# 📋 Deployment Checklist

Checklist lengkap sebelum deploy ke production.

## 🔒 Security

### Environment Variables
- [ ] Ganti `SESSION_SECRET` dengan string random 32+ karakter
- [ ] Update `DATABASE_URL` dengan credentials production
- [ ] Verifikasi `WHATSAPP_NUMBER` sudah benar
- [ ] Jangan commit file `.env` ke git (sudah ada di .gitignore)

### Database Security
- [ ] Gunakan user MySQL dengan privilege terbatas (bukan root)
- [ ] Enable SSL connection untuk database (jika remote)
- [ ] Setup database backup otomatis

### Admin Security
- [ ] Ganti password admin default
- [ ] Gunakan password kompleks (min 12 karakter, campuran huruf/angka/simbol)
- [ ] Buat admin dengan email yang valid untuk recovery

## 🗄️ Database

### Setup Production Database
- [ ] Create database: `CREATE DATABASE umrohpro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
- [ ] Create dedicated MySQL user
- [ ] Grant privileges: `GRANT ALL ON umrohpro.* TO 'umrohpro_user'@'localhost' IDENTIFIED BY 'strong_password';`
- [ ] Test connection dari aplikasi
- [ ] Run: `npm run db:push` di production
- [ ] Verify tables created: `contacts`, `admins`

### Database Optimization
- [ ] Add indexes untuk query performance (already in schema)
- [ ] Setup connection pooling (Prisma default)
- [ ] Monitor query performance

## 🚀 Build & Deploy

### Pre-Build
- [ ] Run `npm run build` locally untuk test
- [ ] Check build errors
- [ ] Test dengan `npm run preview`
- [ ] Verify all pages load correctly

### Server Requirements
- [ ] Node.js 18+ installed
- [ ] MySQL 8.x atau MariaDB 10.x
- [ ] Minimum 1GB RAM
- [ ] Minimum 10GB disk space

### Deploy Steps
1. [ ] Upload project ke server (or git clone)
2. [ ] Install dependencies: `npm install --production`
3. [ ] Setup `.env` file dengan production values
4. [ ] Run: `npm run db:push`
5. [ ] Create admin: `npx ts-node scripts/create-admin.ts`
6. [ ] Build: `npm run build`
7. [ ] Install PM2: `npm install -g pm2`
8. [ ] Start: `pm2 start npm --name umrohpro -- start`
9. [ ] Save PM2 config: `pm2 save`
10. [ ] Setup PM2 startup: `pm2 startup`

## 🌐 Web Server

### Nginx Configuration
- [ ] Install Nginx
- [ ] Create site config: `/etc/nginx/sites-available/umrohpro`
- [ ] Enable site: `ln -s /etc/nginx/sites-available/umrohpro /etc/nginx/sites-enabled/`
- [ ] Test config: `nginx -t`
- [ ] Reload: `systemctl reload nginx`

### Example Nginx Config
```nginx
server {
    listen 80;
    server_name umrohpro.com www.umrohpro.com;
    
    client_max_body_size 10M;
    
    location / {
        proxy_pass http://localhost:4321;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### SSL Certificate
- [ ] Install Certbot: `sudo apt install certbot python3-certbot-nginx`
- [ ] Get certificate: `sudo certbot --nginx -d umrohpro.com -d www.umrohpro.com`
- [ ] Test auto-renewal: `sudo certbot renew --dry-run`
- [ ] Verify HTTPS works

## 🔍 Testing Production

### Landing Page Tests
- [ ] Open https://umrohpro.com
- [ ] Check all sections load
- [ ] Test responsive design (mobile/tablet)
- [ ] Submit contact form
- [ ] Verify data di database
- [ ] Check WhatsApp link works

### Admin Panel Tests
- [ ] Open https://umrohpro.com/admin/login
- [ ] Login dengan admin credentials
- [ ] Check dashboard stats
- [ ] View contacts list
- [ ] Test edit contact
- [ ] Test delete contact
- [ ] Test filter & search
- [ ] Test logout

### Performance Tests
- [ ] Run Lighthouse test (target: 90+ score)
- [ ] Check page load time (<3 seconds)
- [ ] Test form submission speed
- [ ] Monitor server CPU/RAM usage

## 📊 Monitoring

### Setup Monitoring
- [ ] Install monitoring tool (PM2 monitoring, New Relic, etc)
- [ ] Setup error logging
- [ ] Configure alert notifications
- [ ] Monitor disk space
- [ ] Monitor database connections

### Logs
- [ ] Check PM2 logs: `pm2 logs umrohpro`
- [ ] Check Nginx logs: `/var/log/nginx/error.log`
- [ ] Setup log rotation
- [ ] Monitor error rates

## 🔄 Backup

### Database Backup
- [ ] Setup automated MySQL backups
- [ ] Test backup restoration
- [ ] Store backups off-site

Example cron job:
```bash
# Daily backup at 2 AM
0 2 * * * mysqldump -u umrohpro_user -p'password' umrohpro > /backups/umrohpro_$(date +\%Y\%m\%d).sql
```

### Application Backup
- [ ] Backup `.env` file (securely)
- [ ] Backup uploaded files (jika ada)
- [ ] Keep git repository updated

## 🎯 Post-Deploy

### DNS Configuration
- [ ] Point domain A record to server IP
- [ ] Add www CNAME record
- [ ] Wait for DNS propagation (up to 48 hours)
- [ ] Verify domain resolves correctly

### Final Checks
- [ ] All features working
- [ ] No console errors
- [ ] Forms submitting correctly
- [ ] Admin panel accessible
- [ ] HTTPS enabled and working
- [ ] WhatsApp links working
- [ ] Email notifications (if configured)

### Documentation
- [ ] Document deployment process
- [ ] Save all credentials securely (use password manager)
- [ ] Create runbook for common issues
- [ ] Share access with team (if applicable)

## 🚨 Rollback Plan

### If Deployment Fails
1. [ ] Stop PM2: `pm2 stop umrohpro`
2. [ ] Restore database from backup
3. [ ] Roll back to previous version
4. [ ] Check logs for errors
5. [ ] Fix issues in development
6. [ ] Re-deploy after testing

## 📈 Optimization (Optional)

### Performance
- [ ] Enable Gzip compression in Nginx
- [ ] Setup CDN for static assets
- [ ] Optimize images
- [ ] Enable browser caching
- [ ] Setup Redis for session storage (advanced)

### SEO
- [ ] Submit sitemap to Google Search Console
- [ ] Add Google Analytics
- [ ] Add Facebook Pixel (if needed)
- [ ] Verify structured data
- [ ] Check meta tags

## ✅ Final Verification

- [ ] Landing page: https://umrohpro.com ✅
- [ ] Admin login: https://umrohpro.com/admin/login ✅
- [ ] Contact form working ✅
- [ ] Admin CRUD operations working ✅
- [ ] HTTPS enabled ✅
- [ ] Backups configured ✅
- [ ] Monitoring setup ✅
- [ ] Documentation complete ✅

---

**Deployment Date**: ___________
**Deployed By**: ___________
**Version**: 1.0.0
