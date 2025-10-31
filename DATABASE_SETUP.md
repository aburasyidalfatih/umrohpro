# Database Setup - UmrohPro

## ✅ Database Configuration

**Database Name:** `umrohpro-com`
**Connection:** MySQL via XAMPP (localhost:3306)
**User:** root (no password)

## 📊 Database Schema

### Table: `contacts`
Menyimpan data form konsultasi dari landing page.

| Column    | Type         | Description                          |
|-----------|--------------|--------------------------------------|
| id        | INT          | Primary key, auto increment          |
| name      | VARCHAR(255) | Nama lengkap user                    |
| email     | VARCHAR(255) | Email user                           |
| phone     | VARCHAR(50)  | Nomor WhatsApp                       |
| company   | VARCHAR(255) | Nama travel/perusahaan (opsional)    |
| message   | TEXT         | Pesan konsultasi                     |
| status    | VARCHAR(20)  | Status: new, contacted, closed       |
| notes     | TEXT         | Catatan admin (opsional)             |
| createdAt | DATETIME     | Waktu submit                         |
| updatedAt | DATETIME     | Waktu update terakhir                |

### Table: `admins`
Menyimpan data user admin untuk akses dashboard.

| Column    | Type         | Description                          |
|-----------|--------------|--------------------------------------|
| id        | INT          | Primary key, auto increment          |
| username  | VARCHAR(100) | Username untuk login (unique)        |
| password  | VARCHAR(255) | Password (hashed dengan bcrypt)      |
| name      | VARCHAR(255) | Nama lengkap admin                   |
| email     | VARCHAR(255) | Email admin (unique)                 |
| isActive  | BOOLEAN      | Status aktif/nonaktif                |
| createdAt | DATETIME     | Waktu pembuatan akun                 |
| updatedAt | DATETIME     | Waktu update terakhir                |

## 🔐 Default Admin Credentials

```
Username: admin
Password: admin123
Email: admin@umrohpro.com
```

⚠️ **PENTING:** Segera ubah password default setelah login pertama kali!

## 🚀 Setup Commands

### 1. Generate Prisma Client
```bash
npm run db:generate
```

### 2. Push Schema to Database
```bash
npm run db:push
```

### 3. Seed Admin User
```bash
npm run db:seed
```

### 4. Open Prisma Studio (Database GUI)
```bash
npm run db:studio
```
Akses di: http://localhost:5555

## 🔧 Manual Database Access

### Via phpMyAdmin (XAMPP)
1. Buka http://localhost/phpmyadmin
2. Pilih database: `umrohpro-com`
3. Lihat tables: `contacts`, `admins`

### Via MySQL CLI
```bash
mysql -u root -p
USE umrohpro-com;
SHOW TABLES;
SELECT * FROM admins;
SELECT * FROM contacts;
```

## 📝 Environment Variables

File: `.env`

```env
DATABASE_URL="mysql://root:@localhost:3306/umrohpro-com"
SESSION_SECRET="umrohpro-session-secret-2025-change-in-production"
WHATSAPP_NUMBER="628114517212"
```

## 🔄 Database Workflow

### Ketika User Submit Form Konsultasi:
1. User mengisi form di landing page
2. Data disimpan ke table `contacts` dengan status "new"
3. User di-redirect ke WhatsApp 08114517212
4. Admin dapat melihat data di dashboard `/admin/contacts`

### Mengelola Contacts:
1. Login ke admin dashboard
2. Buka `/admin/contacts`
3. Lihat daftar contacts dengan berbagai status
4. Update status: new → contacted → closed
5. Tambahkan notes untuk tracking

## 🛡️ Security

- Password admin di-hash menggunakan bcrypt (cost: 10)
- Database connection hanya dari localhost
- Session menggunakan secret key yang harus diubah di production
- SQL injection protected dengan Prisma ORM

## 📌 Troubleshooting

### Database Connection Failed
1. Pastikan MySQL XAMPP sudah running
2. Cek database `umrohpro-com` sudah dibuat
3. Verifikasi connection string di `.env`
4. Test dengan: `npx prisma db push`

### Admin Login Failed
1. Cek apakah admin user sudah di-seed
2. Verifikasi di phpMyAdmin: `SELECT * FROM admins;`
3. Re-run seed jika perlu: `npm run db:seed`

### Prisma Client Error
1. Stop dev server jika running
2. Hapus folder `node_modules/.prisma`
3. Run: `npm run db:generate`
4. Restart dev server

## 🎯 Next Steps

1. ✅ Database setup complete
2. ✅ Admin user created
3. ✅ Contact form integrated
4. 🔲 Login ke admin dashboard: http://localhost:4321/admin
5. 🔲 Test form submission
6. 🔲 Verify WhatsApp redirect works
7. 🔲 Update admin password

---

**Setup Date:** 31 Oktober 2025
**Database:** umrohpro-com (MySQL)
**ORM:** Prisma v6.1.0
