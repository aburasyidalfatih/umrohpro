<?php
/**
 * UmrohPro Installer
 * Upload file ini ke root hosting Anda, lalu buka di browser
 * Hapus file ini setelah instalasi selesai!
 */

define('INSTALLER_VERSION', '1.0.0');
define('REPO_ZIP', 'https://umrohpro.com/api/download-update');

session_start();

$step = $_GET['step'] ?? 1;
$errors = [];
$success = '';

// ── Helper functions ──────────────────────────────────────────────────────────

function checkRequirements(): array {
    $checks = [];
    $checks['php'] = ['label' => 'PHP >= 8.1', 'ok' => version_compare(PHP_VERSION, '8.1.0', '>='), 'value' => PHP_VERSION];
    $checks['pdo_mysql'] = ['label' => 'PDO MySQL', 'ok' => extension_loaded('pdo_mysql'), 'value' => extension_loaded('pdo_mysql') ? 'Tersedia' : 'Tidak tersedia'];
    $checks['zip'] = ['label' => 'ZipArchive', 'ok' => class_exists('ZipArchive'), 'value' => class_exists('ZipArchive') ? 'Tersedia' : 'Tidak tersedia'];
    $checks['curl'] = ['label' => 'cURL', 'ok' => function_exists('curl_init'), 'value' => function_exists('curl_init') ? 'Tersedia' : 'Tidak tersedia'];
    $checks['writable'] = ['label' => 'Folder writable', 'ok' => is_writable(__DIR__), 'value' => is_writable(__DIR__) ? 'Writable' : 'Tidak writable'];
    return $checks;
}

function downloadAndExtract(string $licenseKey, string $domain): array {
    $ch = curl_init(REPO_ZIP);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_TIMEOUT => 300,
        CURLOPT_HTTPHEADER => [
            "X-License-Key: $licenseKey",
            "X-License-Domain: $domain",
        ],
    ]);
    $data = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($httpCode !== 200 || !$data) {
        return ['ok' => false, 'error' => "Gagal download: HTTP $httpCode. Pastikan license key valid."];
    }

    $zipPath = sys_get_temp_dir() . '/umrohpro-install.zip';
    file_put_contents($zipPath, $data);

    $zip = new ZipArchive();
    if ($zip->open($zipPath) !== true) {
        return ['ok' => false, 'error' => 'Gagal membuka file ZIP'];
    }

    // Extract to current directory
    $zip->extractTo(__DIR__);
    $zip->close();
    unlink($zipPath);

    return ['ok' => true];
}

function setupDatabase(array $db): array {
    try {
        $pdo = new PDO("mysql:host={$db['host']};port={$db['port']}", $db['user'], $db['pass']);
        $pdo->exec("CREATE DATABASE IF NOT EXISTS `{$db['name']}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        return ['ok' => true, 'pdo' => $pdo];
    } catch (PDOException $e) {
        return ['ok' => false, 'error' => 'Koneksi database gagal: ' . $e->getMessage()];
    }
}

function writeEnvFile(array $db, string $appUrl, string $appKey): void {
    $env = <<<ENV
APP_NAME=UmrohPro
APP_ENV=production
APP_KEY=base64:{$appKey}
APP_DEBUG=false
APP_URL={$appUrl}

LOG_CHANNEL=stack
LOG_LEVEL=error

DB_CONNECTION=mysql
DB_HOST={$db['host']}
DB_PORT={$db['port']}
DB_DATABASE={$db['name']}
DB_USERNAME={$db['user']}
DB_PASSWORD={$db['pass']}

CACHE_DRIVER=file
SESSION_DRIVER=file
QUEUE_CONNECTION=database
ENV;
    file_put_contents(__DIR__ . '/.env', $env);
}

// ── Process POST ──────────────────────────────────────────────────────────────

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if ($step == 2) {
        // Validate license
        $licenseKey = trim($_POST['license_key'] ?? '');
        $domain = $_SERVER['HTTP_HOST'];

        $ch = curl_init("https://umrohpro.com/api/verify-license");
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode(['key' => $licenseKey, 'domain' => $domain]),
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_TIMEOUT => 15,
        ]);
        $res = json_decode(curl_exec($ch), true);
        curl_close($ch);

        if (!($res['valid'] ?? false)) {
            $errors[] = $res['message'] ?? 'License key tidak valid';
        } else {
            $_SESSION['license_key'] = $licenseKey;
            $_SESSION['license_plan'] = $res['plan'];
            header('Location: ?step=3');
            exit;
        }
    }

    if ($step == 3) {
        // Validate DB
        $db = [
            'host' => trim($_POST['db_host'] ?? 'localhost'),
            'port' => trim($_POST['db_port'] ?? '3306'),
            'name' => trim($_POST['db_name'] ?? ''),
            'user' => trim($_POST['db_user'] ?? ''),
            'pass' => trim($_POST['db_pass'] ?? ''),
        ];
        $appUrl = rtrim(trim($_POST['app_url'] ?? ''), '/');

        if (!$db['name'] || !$db['user']) {
            $errors[] = 'Nama database dan username wajib diisi';
        } else {
            $result = setupDatabase($db);
            if (!$result['ok']) {
                $errors[] = $result['error'];
            } else {
                $_SESSION['db'] = $db;
                $_SESSION['app_url'] = $appUrl;
                header('Location: ?step=4');
                exit;
            }
        }
    }

    if ($step == 4) {
        // Download & install
        $licenseKey = $_SESSION['license_key'] ?? '';
        $domain = $_SERVER['HTTP_HOST'];
        $db = $_SESSION['db'] ?? [];
        $appUrl = $_SESSION['app_url'] ?? '';

        // Download files
        $result = downloadAndExtract($licenseKey, $domain);
        if (!$result['ok']) {
            $errors[] = $result['error'];
        } else {
            // Write .env
            $appKey = base64_encode(random_bytes(32));
            writeEnvFile($db, $appUrl, $appKey);

            // Run migrations via artisan
            $artisan = __DIR__ . '/artisan';
            if (file_exists($artisan)) {
                exec("php $artisan migrate --force 2>&1", $output);
                exec("php $artisan key:generate --force 2>&1");
                exec("php $artisan storage:link 2>&1");
                exec("php $artisan config:cache 2>&1");
            }

            $_SESSION['install_done'] = true;
            header('Location: ?step=5');
            exit;
        }
    }
}

// ── HTML ──────────────────────────────────────────────────────────────────────
$requirements = checkRequirements();
$allOk = array_reduce($requirements, fn($c, $r) => $c && $r['ok'], true);
?>
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>UmrohPro Installer</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Segoe UI',system-ui,sans-serif;background:#f0fdf4;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.wrap{width:100%;max-width:560px}
.header{text-align:center;margin-bottom:24px}
.logo{width:56px;height:56px;background:#059669;border-radius:14px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:12px}
.logo svg{width:30px;height:30px;color:#fff}
h1{font-size:22px;font-weight:800;color:#0f172a;margin-bottom:4px}
.subtitle{font-size:13px;color:#64748b}
.card{background:#fff;border-radius:16px;padding:28px;box-shadow:0 4px 20px rgba(0,0,0,0.08);border:1px solid #e2e8f0}
.steps{display:flex;gap:0;margin-bottom:28px;border-radius:10px;overflow:hidden;border:1px solid #e2e8f0}
.step{flex:1;padding:10px 4px;text-align:center;font-size:11px;font-weight:600;background:#f8fafc;color:#94a3b8;border-right:1px solid #e2e8f0}
.step:last-child{border-right:none}
.step.active{background:#059669;color:#fff}
.step.done{background:#dcfce7;color:#15803d}
h2{font-size:16px;font-weight:800;color:#0f172a;margin-bottom:16px}
.check{display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid #f1f5f9;font-size:13px}
.check:last-child{border-bottom:none}
.ok{color:#15803d;font-weight:600}
.fail{color:#b91c1c;font-weight:600}
.form-group{margin-bottom:14px}
label{display:block;font-size:12px;font-weight:700;color:#475569;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.3px}
input{width:100%;border:1.5px solid #e2e8f0;border-radius:8px;padding:9px 12px;font-size:13px;outline:none;transition:border-color .15s}
input:focus{border-color:#059669;box-shadow:0 0 0 3px rgba(5,150,105,0.1)}
.btn{width:100%;padding:11px;background:#059669;color:#fff;border:none;border-radius:8px;font-size:14px;font-weight:700;cursor:pointer;transition:background .15s}
.btn:hover{background:#047857}
.btn:disabled{background:#94a3b8;cursor:not-allowed}
.error{background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;padding:10px 14px;border-radius:8px;font-size:13px;margin-bottom:14px}
.info{background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af;padding:10px 14px;border-radius:8px;font-size:13px;margin-bottom:14px}
.success-icon{width:64px;height:64px;background:#dcfce7;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 16px}
.success-icon svg{width:32px;height:32px;color:#15803d}
.warning{background:#fffbeb;border:1px solid #fde68a;color:#92400e;padding:10px 14px;border-radius:8px;font-size:12px;margin-top:14px}
</style>
</head>
<body>
<div class="wrap">
  <div class="header">
    <div class="logo">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
    </div>
    <h1>UmrohPro Installer</h1>
    <p class="subtitle">v<?= INSTALLER_VERSION ?> · Wizard Instalasi Otomatis</p>
  </div>

  <div class="steps">
    <div class="step <?= $step >= 1 ? ($step > 1 ? 'done' : 'active') : '' ?>">1. Cek Sistem</div>
    <div class="step <?= $step >= 2 ? ($step > 2 ? 'done' : 'active') : '' ?>">2. Lisensi</div>
    <div class="step <?= $step >= 3 ? ($step > 3 ? 'done' : 'active') : '' ?>">3. Database</div>
    <div class="step <?= $step >= 4 ? ($step > 4 ? 'done' : 'active') : '' ?>">4. Install</div>
    <div class="step <?= $step >= 5 ? 'active' : '' ?>">5. Selesai</div>
  </div>

  <div class="card">

  <?php if (!empty($errors)): ?>
    <div class="error"><?= implode('<br>', array_map('htmlspecialchars', $errors)) ?></div>
  <?php endif; ?>

  <?php if ($step == 1): ?>
    <h2>Cek Persyaratan Sistem</h2>
    <?php foreach ($requirements as $check): ?>
    <div class="check">
      <span><?= $check['label'] ?></span>
      <span class="<?= $check['ok'] ? 'ok' : 'fail' ?>"><?= $check['ok'] ? '✓ ' : '✗ ' ?><?= htmlspecialchars($check['value']) ?></span>
    </div>
    <?php endforeach; ?>
    <br>
    <?php if ($allOk): ?>
      <a href="?step=2"><button class="btn">Lanjut →</button></a>
    <?php else: ?>
      <div class="error">Beberapa persyaratan tidak terpenuhi. Hubungi hosting provider Anda.</div>
    <?php endif; ?>

  <?php elseif ($step == 2): ?>
    <h2>Verifikasi License Key</h2>
    <div class="info">Masukkan license key yang Anda terima setelah pembelian. License key akan dikunci ke domain ini: <strong><?= htmlspecialchars($_SERVER['HTTP_HOST']) ?></strong></div>
    <form method="POST">
      <div class="form-group">
        <label>License Key</label>
        <input type="text" name="license_key" required placeholder="UMP-XXXXXXXX-XXXXXXXX-XXXXXXXX" style="font-family:monospace;letter-spacing:1px" value="<?= htmlspecialchars($_POST['license_key'] ?? '') ?>">
      </div>
      <button type="submit" class="btn">Verifikasi & Lanjut →</button>
    </form>

  <?php elseif ($step == 3): ?>
    <h2>Konfigurasi Database</h2>
    <div class="info">Buat database MySQL baru di cPanel terlebih dahulu, lalu isi detail di bawah.</div>
    <form method="POST">
      <div class="form-group">
        <label>App URL</label>
        <input type="url" name="app_url" required placeholder="https://yourdomain.com" value="<?= htmlspecialchars($_POST['app_url'] ?? 'https://' . $_SERVER['HTTP_HOST']) ?>">
      </div>
      <div class="form-group">
        <label>DB Host</label>
        <input type="text" name="db_host" value="<?= htmlspecialchars($_POST['db_host'] ?? 'localhost') ?>">
      </div>
      <div class="form-group">
        <label>DB Port</label>
        <input type="text" name="db_port" value="<?= htmlspecialchars($_POST['db_port'] ?? '3306') ?>">
      </div>
      <div class="form-group">
        <label>Nama Database</label>
        <input type="text" name="db_name" required placeholder="nama_database" value="<?= htmlspecialchars($_POST['db_name'] ?? '') ?>">
      </div>
      <div class="form-group">
        <label>Username Database</label>
        <input type="text" name="db_user" required placeholder="username_db" value="<?= htmlspecialchars($_POST['db_user'] ?? '') ?>">
      </div>
      <div class="form-group">
        <label>Password Database</label>
        <input type="password" name="db_pass" placeholder="password_db">
      </div>
      <button type="submit" class="btn">Test & Lanjut →</button>
    </form>

  <?php elseif ($step == 4): ?>
    <h2>Instalasi</h2>
    <div class="info">Klik tombol di bawah untuk mulai download dan instalasi. Proses ini membutuhkan waktu 1-3 menit.</div>
    <form method="POST" onsubmit="this.querySelector('button').disabled=true;this.querySelector('button').textContent='Menginstall...'">
      <button type="submit" class="btn">🚀 Mulai Instalasi</button>
    </form>

  <?php elseif ($step == 5): ?>
    <div style="text-align:center">
      <div class="success-icon">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
      </div>
      <h2 style="margin-bottom:8px">Instalasi Berhasil! 🎉</h2>
      <p style="color:#64748b;font-size:13px;margin-bottom:20px">UmrohPro berhasil diinstall di server Anda.</p>
      <a href="<?= htmlspecialchars($_SESSION['app_url'] ?? '/') ?>/admin/login">
        <button class="btn" style="margin-bottom:12px">Buka Admin Panel →</button>
      </a>
    </div>
    <div class="warning">
      ⚠️ <strong>Penting:</strong> Hapus file <code>install.php</code> ini dari server Anda sekarang untuk keamanan!
    </div>

  <?php endif; ?>

  </div>
</div>
</body>
</html>
