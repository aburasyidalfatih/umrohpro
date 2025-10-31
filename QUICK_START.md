# 🚀 Quick Start Guide - UmrohPro

Panduan cepat untuk mulai menggunakan UmrohPro dalam 5 menit!

## ⚡ Setup Cepat (5 Menit)

### 1. Install Dependencies (1 menit)

```bash
npm install
```

### 2. Setup Database (2 menit)

**A. Buat Database MySQL**

```sql
CREATE DATABASE umrohpro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**B. Update `.env` file**

File `.env` sudah ada dengan konfigurasi default:

```env
DATABASE_URL="mysql://root:@localhost:3306/umrohpro"
SESSION_SECRET="umrohpro-session-secret-2025-change-in-production"
WHATSAPP_NUMBER="628114517212"
```

**Sesuaikan**:
- `root:` → username dan password MySQL Anda
- `localhost:3306` → host dan port MySQL (default sudah benar)
- `umrohpro` → nama database yang sudah dibuat

**C. Push Database Schema**

```bash
npm run db:push
```

Output yang benar:
```
✔ Database schema pushed successfully
```

### 3. Create Admin User (1 menit)

```bash
npx ts-node scripts/create-admin.ts
```

Masukkan data admin:
```
Username: admin
Password: admin123  (ganti dengan password kuat!)
Full Name: Administrator
Email: admin@umrohpro.com
```

### 4. Start Development Server (1 menit)

```bash
npm run dev
```

Output:
```
🚀 astro dev
  Local: http://localhost:4321/
```

## ✅ Test Aplikasi

### 1. Test Landing Page

Buka: http://localhost:4321

**Yang harus terlihat**:
- ✅ Hero section dengan gradient emerald
- ✅ Navigation bar dengan logo UmrohPro
- ✅ Features section (12 fitur cards)
- ✅ Contact form di bagian bawah
- ✅ Footer

### 2. Test Contact Form

1. Scroll ke bagian contact form
2. Isi form:
   - Nama: Test User
   - Email: test@example.com
   - WhatsApp: 08123456789
   - Company: Test Travel (opsional)
   - Pesan: Testing contact form
3. Klik "Kirim Pesan"
4. **Expected**: Muncul notifikasi hijau "Terima kasih! Pesan Anda telah diterima"

### 3. Test Admin Login

Buka: http://localhost:4321/admin/login

1. Login dengan credentials yang dibuat tadi:
   - Username: admin
   - Password: admin123
2. **Expected**: Redirect ke dashboard

### 4. Test Admin Dashboard

URL: http://localhost:4321/admin/dashboard

**Yang harus terlihat**:
- ✅ Stats cards (Total Contacts, New, Contacted, Converted)
- ✅ Quick actions buttons
- ✅ Recent contacts table
- ✅ Logout button

### 5. Test Contacts Management

Klik "Kelola Contacts" atau buka: http://localhost:4321/admin/contacts

**Test features**:
- ✅ Lihat list contacts (should see test submission)
- ✅ Search contacts
- ✅ Filter by status
- ✅ Click "Edit" pada contact → Modal terbuka
- ✅ Update status dari "new" ke "contacted"
- ✅ Tambah notes "Contact sudah dihubungi"
- ✅ Save → Berhasil update
- ✅ Test delete contact (opsional)

## 🎯 Checklist Lengkap

### Database
- [ ] MySQL server running
- [ ] Database `umrohpro` created
- [ ] `npm run db:push` berhasil
- [ ] Tables `contacts` dan `admins` terbuat

### Admin Setup
- [ ] Admin user created via script
- [ ] Bisa login ke /admin/login
- [ ] Dashboard tampil dengan benar

### Landing Page
- [ ] Landing page load tanpa error
- [ ] Semua sections tampil (Hero, Features, Contact)
- [ ] Contact form berfungsi
- [ ] Data masuk ke database

### Admin Panel
- [ ] Login/logout berfungsi
- [ ] Dashboard menampilkan stats
- [ ] Contacts page menampilkan data
- [ ] CRUD operations (View, Edit, Delete) berfungsi
- [ ] Filter & search berfungsi

## 🐛 Common Issues

### Issue: Database Connection Failed

**Error**: `Can't reach database server at localhost:3306`

**Solution**:
```bash
# Check MySQL status
# Windows:
services.msc → MySQL → Start

# Linux/Mac:
sudo systemctl start mysql
```

### Issue: Prisma Client Error

**Error**: `@prisma/client did not initialize yet`

**Solution**:
```bash
npm run db:generate
```

### Issue: Port 4321 Already in Use

**Solution**:
```bash
# Kill process or use different port
PORT=3000 npm run dev
```

### Issue: Admin Script Error

**Error**: `Cannot find module 'readline'`

**Solution**:
```bash
# Install @types/node
npm install --save-dev @types/node

# Run again
npx ts-node scripts/create-admin.ts
```

## 📱 Next Steps

Setelah semua berfungsi:

1. **Customize Content**
   - Edit `src/pages/index.astro` untuk mengubah konten landing page
   - Update WhatsApp number di `.env`

2. **Security**
   - Ganti `SESSION_SECRET` di `.env` dengan string random yang kuat
   - Ganti password admin default

3. **Deployment**
   - Follow panduan deployment di README.md
   - Setup domain dan SSL certificate

4. **Testing Production**
   ```bash
   npm run build
   npm run preview
   ```

## 🎉 Selamat!

Jika semua checklist di atas ✅, setup Anda berhasil!

**What's Working**:
- ✅ Landing page dengan contact form
- ✅ Contact data tersimpan di MySQL
- ✅ Admin panel untuk kelola contacts
- ✅ Authentication system
- ✅ CRUD operations

**Siap untuk Production!** 🚀
