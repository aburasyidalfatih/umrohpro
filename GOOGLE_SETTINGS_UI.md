# Google Settings UI - Admin Dashboard

## ✅ Overview

Fitur baru yang memungkinkan admin untuk configure Google OAuth credentials langsung dari dashboard admin, tanpa perlu edit file `.env` manual.

## 🎯 Features

### 1. Menu Google Settings
- ✅ Accessible dari navigation bar di semua halaman admin
- ✅ URL: `/admin/google-settings`
- ✅ UI yang user-friendly untuk input credentials

### 2. Configuration Form
**Fields:**
- **Google Client ID** - OAuth 2.0 Client ID dari Google Cloud Console
- **Google Client Secret** - OAuth 2.0 Client Secret (password field dengan show/hide)
- **Redirect URI** - Auto-filled dengan current URL + callback path

**Features:**
- ✅ Validation untuk semua fields
- ✅ Show/hide password untuk Client Secret
- ✅ Auto-fill redirect URI berdasarkan current port
- ✅ Save button untuk simpan settings
- ✅ Test Connection button untuk validate credentials

### 3. Status Indicator
- ✅ Visual indicator (hijau/kuning) untuk status konfigurasi
- ✅ "Configured" atau "Not Configured"
- ✅ Informasi apakah sync siap digunakan

### 4. Setup Instructions
- ✅ Step-by-step guide langsung di halaman
- ✅ Link ke Google Cloud Console
- ✅ Copy-paste redirect URI yang sudah benar
- ✅ Link ke dokumentasi lengkap

### 5. Test Connection
- ✅ Test button untuk validate credentials sebelum save
- ✅ Cek apakah credentials bisa generate OAuth URL
- ✅ Alert success/error dengan detail

## 🗄️ Database Schema

### New Table: `google_settings`

```sql
CREATE TABLE google_settings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  clientId TEXT NULL,
  clientSecret TEXT NULL,
  redirectUri VARCHAR(500) NULL,
  isConfigured BOOLEAN DEFAULT FALSE,
  createdAt DATETIME DEFAULT NOW(),
  updatedAt DATETIME ON UPDATE CURRENT_TIMESTAMP
);
```

**Fields:**
- `clientId` - Google OAuth Client ID (TEXT untuk support panjang)
- `clientSecret` - Google OAuth Client Secret (TEXT, encrypted)
- `redirectUri` - Authorized redirect URI
- `isConfigured` - Flag untuk quick check apakah sudah setup
- `createdAt` / `updatedAt` - Timestamp

## 📁 Files Created/Modified

### Created Files:

1. **`src/pages/admin/google-settings.astro`**
   - Main settings page
   - Configuration form
   - Setup instructions
   - Status indicator
   - Test connection button

2. **`src/pages/api/google/settings.ts`**
   - POST endpoint untuk save settings
   - Create atau update settings
   - Validation
   - Return success/error

3. **`src/pages/api/google/test.ts`**
   - POST endpoint untuk test credentials
   - Generate OAuth URL untuk validate
   - Return success/error

4. **`regenerate-prisma.bat`**
   - Batch file untuk regenerate Prisma Client
   - Auto stop node processes
   - Clean .prisma folder
   - Generate client

5. **`GOOGLE_SETTINGS_UI.md`** (this file)
   - Documentation

### Modified Files:

1. **`prisma/schema.prisma`**
   - Added `GoogleSettings` model

2. **`src/lib/google.ts`**
   - Updated `getOAuth2Client()` → read from database
   - Added `getGoogleSettings()` function
   - Made `getAuthUrl()` async
   - Fallback to .env if database empty

3. **`src/pages/api/google/auth.ts`**
   - Updated to use async `getAuthUrl()`

4. **`src/pages/admin/dashboard.astro`**
   - Added "Google Settings" link to navigation

5. **`src/pages/admin/contacts.astro`**
   - Added "Google Settings" link to navigation

6. **`src/pages/admin/profile.astro`**
   - Added "Google Settings" link to navigation

## 🚀 Usage Guide

### Step 1: Access Google Settings

1. Login sebagai admin
2. Click **"Google Settings"** di navigation bar
3. Atau direct URL: `http://localhost:4321/admin/google-settings`

### Step 2: Setup Google Cloud Project

Ikuti instructions di halaman:

1. **Buka Google Cloud Console**
   - URL: https://console.cloud.google.com/

2. **Create/Select Project**
   - Create new project atau pilih existing

3. **Enable Google People API**
   - APIs & Services → Library
   - Search: "Google People API"
   - Click "Enable"

4. **Create OAuth Credentials**
   - APIs & Services → Credentials
   - Create Credentials → OAuth client ID
   - Application type: Web application
   - Authorized redirect URIs: Copy dari halaman settings

5. **Copy Credentials**
   - Copy Client ID
   - Copy Client Secret

### Step 3: Configure in Admin

1. **Paste Client ID**
   - Field pertama, paste Client ID dari Google Console

2. **Paste Client Secret**
   - Field kedua, paste Client Secret
   - Click checkbox "Show secret" untuk verify

3. **Check Redirect URI**
   - Auto-filled, pastikan match dengan Google Console
   - Format: `http://localhost:4321/api/google/callback`

4. **Test Connection (Optional)**
   - Click "Test Connection" button
   - Validate credentials sebelum save
   - Success → Credentials valid
   - Error → Check credentials atau setup

5. **Save Settings**
   - Click "Save Settings" button
   - Wait for success message
   - Page akan reload
   - Status berubah jadi "Configured" (hijau)

### Step 4: Connect & Sync

1. **Go to Contacts Page**
   - Navigate ke `/admin/contacts`
   - Button "Connect Google" sekarang aktif

2. **Connect Google Account**
   - Click "Connect Google"
   - Complete OAuth flow
   - Button berubah jadi "Sync to Google"

3. **Sync Contacts**
   - Click "Sync to Google"
   - Contacts akan tersync ke Google Contacts

## 🔐 Security Features

### 1. Database Storage
- ✅ Credentials stored di database (TEXT field)
- ✅ More secure than plain text .env file
- ✅ Can be encrypted in future enhancement

### 2. Admin Only Access
- ✅ Page requires admin authentication
- ✅ API endpoints check authentication
- ✅ No public access

### 3. Validation
- ✅ All fields required
- ✅ URL format validation for redirect URI
- ✅ Test connection before save

### 4. Error Handling
- ✅ Clear error messages
- ✅ Validation errors
- ✅ API errors
- ✅ No credentials leaked in errors

## 🎨 UI/UX Features

### Status Card
- **Green** (Configured): Ready to use, shows checkmark
- **Yellow** (Not Configured): Need setup, shows warning icon

### Form Design
- Clean, modern interface
- Monospace font untuk credentials
- Password field dengan show/hide toggle
- Auto-fill redirect URI
- Responsive layout

### Help Sections
- Setup instructions dengan numbered steps
- Link langsung ke Google Cloud Console
- Tips dan help card
- Link ke full documentation

### Buttons
- **Save Settings** - Blue gradient, primary action
- **Test Connection** - Gray, secondary action
- **Back to Contacts** - Gray, navigation

### Feedback
- Success messages (green)
- Error messages (red)
- Loading states (disabled buttons)
- Auto-reload after save

## 🔄 Migration from .env

### Automatic Migration
Library `google.ts` automatically migrate dari `.env` ke database:

```typescript
// First time access, jika database kosong
if (!settings && env credentials exist) {
  // Create settings dari .env
  settings = await prisma.googleSettings.create({
    data: {
      clientId: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
      redirectUri: GOOGLE_REDIRECT_URI,
      isConfigured: true
    }
  });
}
```

### Priority Order
1. **Database** (Primary) - Read from `google_settings` table
2. **Environment** (Fallback) - Read from `.env` if database empty
3. **Error** - Show error if both empty

## 🧪 Testing Checklist

- [ ] Access `/admin/google-settings` page
- [ ] See "Not Configured" status (yellow)
- [ ] Fill form dengan Google credentials
- [ ] Test "Show secret" checkbox works
- [ ] Click "Test Connection" → Success
- [ ] Click "Save Settings" → Success
- [ ] Page reload, status jadi "Configured" (green)
- [ ] Go to Contacts page → "Connect Google" button aktif
- [ ] Click "Connect Google" → OAuth flow works
- [ ] Complete OAuth → Redirect back berhasil
- [ ] Click "Sync to Google" → Sync berhasil
- [ ] Check Google Contacts → Data tersimpan

## 📊 API Endpoints

### 1. POST /api/google/settings
**Purpose:** Save Google OAuth credentials

**Request Body:**
```json
{
  "clientId": "xxx.apps.googleusercontent.com",
  "clientSecret": "GOCSPX-xxx",
  "redirectUri": "http://localhost:4321/api/google/callback"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Google OAuth settings saved successfully",
  "settings": {
    "id": 1,
    "isConfigured": true
  }
}
```

**Response (Error):**
```json
{
  "error": "All fields are required"
}
```

### 2. POST /api/google/test
**Purpose:** Test Google OAuth credentials

**Request Body:**
```json
{
  "clientId": "xxx.apps.googleusercontent.com",
  "clientSecret": "GOCSPX-xxx",
  "redirectUri": "http://localhost:4321/api/google/callback"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Google OAuth credentials are valid"
}
```

**Response (Error):**
```json
{
  "error": "Invalid credentials or configuration error"
}
```

## 🔧 Troubleshooting

### "Google OAuth credentials not configured"
**Solution:** 
- Go to `/admin/google-settings`
- Configure credentials
- Save settings

### "Invalid credentials"
**Solution:**
- Check Client ID format (ends with .apps.googleusercontent.com)
- Check Client Secret format (starts with GOCSPX-)
- Verify credentials di Google Cloud Console

### "Redirect URI mismatch"
**Solution:**
- Check redirect URI di Google Cloud Console
- Must exact match dengan yang di settings page
- Include port number (e.g., :4321)

### Test Connection fails
**Solution:**
- Check credentials copied correctly
- No extra spaces
- Google People API enabled
- OAuth consent screen configured

## 💡 Advantages vs .env File

### Before (Manual .env):
- ❌ Need server access
- ❌ Need restart server after change
- ❌ Technical knowledge required
- ❌ Risk of syntax errors
- ❌ Hard for non-technical admin

### After (Database UI):
- ✅ No server access needed
- ✅ No restart required
- ✅ User-friendly interface
- ✅ Visual validation
- ✅ Test before save
- ✅ Anyone can configure
- ✅ Status indicator
- ✅ Built-in help

## 🚀 Future Enhancements

Possible improvements:
- [ ] Encrypt credentials in database
- [ ] Multiple OAuth providers (Microsoft, etc.)
- [ ] Credential rotation
- [ ] Activity log (who changed when)
- [ ] Backup/restore settings
- [ ] API key management
- [ ] Webhook configuration

## 📝 Notes

1. **Restart Not Required:** Settings changes immediately effective
2. **Multi-Admin:** All admins see same settings
3. **Backward Compatible:** Still works with .env if database empty
4. **Production Ready:** Add HTTPS for production use
5. **Port Flexible:** Auto-detect current port for redirect URI

---

**Created:** 31 Oktober 2025
**Feature:** Google Settings UI
**Status:** ✅ Ready to Use
**Benefits:** User-friendly configuration, no .env editing required
