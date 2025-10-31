# UmrohPro - Landing Page & Admin Panel

Platform manajemen travel umroh all-in-one dengan landing page modern dan admin panel untuk mengelola data kontak.

## 🚀 Tech Stack

- **Frontend**: Astro 4.x + Tailwind CSS + Alpine.js
- **Backend**: Astro SSR (Server-Side Rendering)
- **Database**: MySQL + Prisma ORM
- **Authentication**: Session-based (bcrypt)
- **Deployment**: Node.js Standalone

## 📋 Prerequisites

- Node.js 18+ 
- MySQL 8.x atau MariaDB 10.x
- npm atau yarn

## 🛠️ Installation

### 1. Clone atau Copy Project

```bash
cd umrohpro-new
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Database

Buat database MySQL:

```sql
CREATE DATABASE umrohpro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. Configure Environment

Copy `.env.example` ke `.env` dan sesuaikan:

```env
DATABASE_URL="mysql://username:password@localhost:3306/umrohpro"
SESSION_SECRET="your-super-secret-key-change-this-in-production"
WHATSAPP_NUMBER="628114517212"
```

**PENTING**: Ganti `SESSION_SECRET` dengan string random yang kuat untuk production!

### 5. Push Database Schema

```bash
npm run db:push
```

Ini akan membuat tabel-tabel di database berdasarkan Prisma schema.

### 6. Generate Prisma Client

```bash
npm run db:generate
```

### 7. Create Admin User

```bash
npx ts-node scripts/create-admin.ts
```

Ikuti prompt untuk membuat user admin pertama:
- Username: admin (contoh)
- Password: password-yang-kuat
- Full Name: Administrator
- Email: admin@umrohpro.com

## 🏃 Development

Start development server:

```bash
npm run dev
```

Website akan tersedia di:
- Landing Page: http://localhost:4321
- Admin Login: http://localhost:4321/admin/login
- Admin Dashboard: http://localhost:4321/admin/dashboard (setelah login)

## 📦 Build for Production

Build project:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

## 🚀 Deployment

### Deployment ke VPS/Server

1. **Upload project ke server**

```bash
# Build project
npm run build

# Upload folder dist/ dan node_modules/ ke server
# Atau clone repo dan build di server
```

2. **Install PM2 (Process Manager)**

```bash
npm install -g pm2
```

3. **Start aplikasi dengan PM2**

```bash
# Di folder project
pm2 start npm --name "umrohpro" -- start
pm2 save
pm2 startup
```

4. **Setup Nginx sebagai Reverse Proxy**

```nginx
server {
    listen 80;
    server_name umrohpro.com www.umrohpro.com;
    
    location / {
        proxy_pass http://localhost:4321;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

5. **Install SSL dengan Let's Encrypt**

```bash
sudo certbot --nginx -d umrohpro.com -d www.umrohpro.com
```

### Deployment ke Vercel/Netlify

**Note**: Untuk Vercel/Netlify, Anda perlu:
1. Menggunakan MySQL hosting eksternal (PlanetScale, Railway, dll)
2. Update `DATABASE_URL` di environment variables
3. Deploy dengan:

```bash
# Vercel
vercel --prod

# Netlify
netlify deploy --prod
```

## 📊 Database Schema

### Contacts Table
- `id`: Primary key
- `name`: Nama lengkap
- `email`: Email address
- `phone`: Nomor WhatsApp
- `company`: Nama travel/perusahaan (optional)
- `message`: Pesan dari user
- `status`: Status contact (new, contacted, follow-up, converted, closed)
- `notes`: Catatan admin
- `createdAt`: Timestamp
- `updatedAt`: Timestamp

### Admins Table
- `id`: Primary key
- `username`: Username untuk login (unique)
- `password`: Hashed password
- `name`: Nama lengkap
- `email`: Email (unique)
- `isActive`: Status aktif/nonaktif
- `createdAt`: Timestamp
- `updatedAt`: Timestamp

## 🔐 Security

- Password di-hash dengan bcrypt (10 rounds)
- Session-based authentication dengan httpOnly cookies
- CSRF protection (built-in Astro)
- Input validation di API routes
- SQL injection protection (Prisma ORM)

## 📱 Features

### Landing Page
✅ Hero section dengan stats
✅ Features showcase (12+ fitur)
✅ Contact form terintegrasi
✅ Responsive design (mobile-first)
✅ WhatsApp integration
✅ SEO optimized

### Admin Panel
✅ Login system dengan session
✅ Dashboard dengan statistik real-time
✅ Contacts management (CRUD)
✅ Filter & search contacts
✅ Status update & notes
✅ Pagination support
✅ Responsive admin interface

## 🛠️ Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run db:push      # Push Prisma schema to database
npm run db:studio    # Open Prisma Studio (GUI for database)
npm run db:generate  # Generate Prisma Client
```

## 🐛 Troubleshooting

### Database Connection Error

```bash
# Check MySQL is running
sudo systemctl status mysql

# Test connection
mysql -u username -p -h localhost
```

### Port Already in Use

```bash
# Change port in package.json atau gunakan env:
PORT=3000 npm run dev
```

### Prisma Client Error

```bash
# Regenerate Prisma Client
npm run db:generate

# Clear node_modules dan reinstall
rm -rf node_modules
npm install
```

## 📝 TODO / Future Enhancements

- [ ] Email notifications untuk contact baru
- [ ] WhatsApp API integration untuk auto-reply
- [ ] Export contacts ke CSV/Excel
- [ ] Multi-admin dengan role-based access
- [ ] Contact analytics & reporting
- [ ] Bulk actions (delete, update status)
- [ ] Activity log/audit trail

## 📞 Support

Untuk pertanyaan atau bantuan:
- WhatsApp: 0811-4517-212
- Email: info@umrohpro.com

## 📄 License

© 2025 UmrohPro. All rights reserved.
