#!/bin/bash
# UmrohPro VPS Installer
# Usage: bash install-vps.sh

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}"
echo "╔══════════════════════════════════════╗"
echo "║     UmrohPro VPS Installer v1.0      ║"
echo "╚══════════════════════════════════════╝"
echo -e "${NC}"

# ── Check requirements ────────────────────────────────────────────────────────
echo -e "${YELLOW}Mengecek persyaratan sistem...${NC}"

command -v php >/dev/null 2>&1 || { echo -e "${RED}PHP tidak ditemukan. Install PHP 8.1+ terlebih dahulu.${NC}"; exit 1; }
command -v composer >/dev/null 2>&1 || { echo -e "${RED}Composer tidak ditemukan.${NC}"; exit 1; }
command -v mysql >/dev/null 2>&1 || { echo -e "${RED}MySQL tidak ditemukan.${NC}"; exit 1; }
command -v nginx >/dev/null 2>&1 || command -v apache2 >/dev/null 2>&1 || echo -e "${YELLOW}Warning: Nginx/Apache tidak ditemukan${NC}"

PHP_VERSION=$(php -r "echo PHP_MAJOR_VERSION.'.'.PHP_MINOR_VERSION;")
echo -e "${GREEN}✓ PHP $PHP_VERSION${NC}"

# ── Input ─────────────────────────────────────────────────────────────────────
echo ""
read -p "License Key (UMP-XXXX-XXXX-XXXX): " LICENSE_KEY
read -p "Domain (contoh: yourdomain.com): " DOMAIN
read -p "Install directory (default: /var/www/$DOMAIN): " INSTALL_DIR
INSTALL_DIR=${INSTALL_DIR:-/var/www/$DOMAIN}
read -p "DB Host (default: localhost): " DB_HOST
DB_HOST=${DB_HOST:-localhost}
read -p "DB Name: " DB_NAME
read -p "DB User: " DB_USER
read -s -p "DB Password: " DB_PASS
echo ""
read -p "Admin Email: " ADMIN_EMAIL
read -s -p "Admin Password: " ADMIN_PASS
echo ""

# ── Verify license ────────────────────────────────────────────────────────────
echo -e "\n${YELLOW}Memverifikasi license key...${NC}"
VERIFY=$(curl -s -X POST https://umrohpro.com/api/verify-license \
  -H "Content-Type: application/json" \
  -d "{\"key\":\"$LICENSE_KEY\",\"domain\":\"$DOMAIN\"}")

VALID=$(echo $VERIFY | python3 -c "import sys,json; print(json.load(sys.stdin).get('valid','false'))" 2>/dev/null || echo "false")

if [ "$VALID" != "True" ] && [ "$VALID" != "true" ]; then
  MSG=$(echo $VERIFY | python3 -c "import sys,json; print(json.load(sys.stdin).get('message','Invalid'))" 2>/dev/null)
  echo -e "${RED}License tidak valid: $MSG${NC}"
  exit 1
fi
echo -e "${GREEN}✓ License valid${NC}"

# ── Download files ────────────────────────────────────────────────────────────
echo -e "${YELLOW}Mendownload UmrohPro...${NC}"
mkdir -p $INSTALL_DIR
curl -s -L \
  -H "X-License-Key: $LICENSE_KEY" \
  -H "X-License-Domain: $DOMAIN" \
  https://umrohpro.com/api/download-update \
  -o /tmp/umrohpro.zip

unzip -q /tmp/umrohpro.zip -d $INSTALL_DIR
rm /tmp/umrohpro.zip
echo -e "${GREEN}✓ File berhasil didownload${NC}"

# ── Setup ─────────────────────────────────────────────────────────────────────
cd $INSTALL_DIR

echo -e "${YELLOW}Menginstall dependencies...${NC}"
composer install --no-dev --optimize-autoloader -q

# Write .env
APP_KEY=$(php -r "echo 'base64:'.base64_encode(random_bytes(32));")
cat > .env <<EOF
APP_NAME=UmrohPro
APP_ENV=production
APP_KEY=$APP_KEY
APP_DEBUG=false
APP_URL=https://$DOMAIN

DB_CONNECTION=mysql
DB_HOST=$DB_HOST
DB_PORT=3306
DB_DATABASE=$DB_NAME
DB_USERNAME=$DB_USER
DB_PASSWORD=$DB_PASS

CACHE_DRIVER=file
SESSION_DRIVER=file
QUEUE_CONNECTION=database
EOF

echo -e "${YELLOW}Menjalankan migrasi database...${NC}"
php artisan migrate --force -q
php artisan storage:link -q
php artisan config:cache -q
php artisan route:cache -q

# Set permissions
chown -R www-data:www-data $INSTALL_DIR 2>/dev/null || true
chmod -R 755 $INSTALL_DIR
chmod -R 775 $INSTALL_DIR/storage $INSTALL_DIR/bootstrap/cache

echo -e "${GREEN}✓ Instalasi selesai!${NC}"
echo ""
echo -e "${BLUE}╔══════════════════════════════════════╗"
echo "║         Instalasi Berhasil! 🎉        ║"
echo "╠══════════════════════════════════════╣"
echo "║  URL    : https://$DOMAIN"
echo "║  Admin  : https://$DOMAIN/admin/login"
echo "╚══════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}Langkah selanjutnya:${NC}"
echo "1. Setup Nginx/Apache untuk domain $DOMAIN"
echo "2. Setup SSL dengan: certbot --nginx -d $DOMAIN"
echo "3. Setup Supervisor untuk queue worker"
