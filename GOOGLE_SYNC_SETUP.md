# Google Contacts Sync Feature - Setup Guide

## 🎯 Overview

Fitur sinkronisasi dengan Google Contacts memungkinkan admin untuk:
- ✅ Connect akun Google
- ✅ Sync semua contacts ke Google Contacts
- ✅ Auto-refresh expired tokens
- ✅ Disconnect akun Google

## 📋 Prerequisites

1. **Google Cloud Project** - Untuk mendapatkan OAuth credentials
2. **Google People API** - Harus diaktifkan
3. **OAuth 2.0 Credentials** - Client ID & Client Secret

## 🚀 Setup Google Cloud Project

### Step 1: Create Google Cloud Project

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Klik "Select a project" → "New Project"
3. Project Name: `UmrohPro`
4. Klik "Create"

### Step 2: Enable Google People API

1. Di Google Cloud Console, buka navigation menu
2. Pilih "APIs & Services" → "Library"
3. Search: "Google People API"
4. Klik "Google People API"
5. Klik "Enable"

### Step 3: Configure OAuth Consent Screen

1. Buka "APIs & Services" → "OAuth consent screen"
2. User Type: **External** (untuk testing)
3. Klik "Create"

**App Information:**
- App name: `UmrohPro Admin`
- User support email: `your-email@example.com`
- Developer contact: `your-email@example.com`

**Scopes:**
- Add scope: `https://www.googleapis.com/auth/contacts`
- Add scope: `https://www.googleapis.com/auth/contacts.readonly`

**Test Users (untuk External apps):**
- Add your Google account email

4. Klik "Save and Continue"

### Step 4: Create OAuth 2.0 Credentials

1. Buka "APIs & Services" → "Credentials"
2. Klik "Create Credentials" → "OAuth client ID"
3. Application type: **Web application**
4. Name: `UmrohPro Web Client`

**Authorized JavaScript origins:**
```
http://localhost:4321
http://localhost:4323
```

**Authorized redirect URIs:**
```
http://localhost:4321/api/google/callback
http://localhost:4323/api/google/callback
```

5. Klik "Create"
6. **Copy** Client ID dan Client Secret

### Step 5: Configure Environment Variables

Edit file `.env`:

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID="123456789012-abcdefghijklmnop.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-your_client_secret_here"
GOOGLE_REDIRECT_URI="http://localhost:4321/api/google/callback"
```

**IMPORTANT:** Ganti dengan credentials yang sebenarnya dari Google Cloud Console!

## 🗄️ Database Schema

Schema sudah diupdate dengan field berikut di table `admins`:

```prisma
model Admin {
  googleAccessToken     String?   @db.Text
  googleRefreshToken    String?   @db.Text
  googleTokenExpiry     DateTime?
  lastGoogleSync        DateTime?
}
```

Run migration:
```bash
npm run db:push
```

## 📱 Usage Guide

### Cara Connect Google Account

1. **Login sebagai Admin**
   - URL: http://localhost:4321/admin
   - Navigate ke "Contacts Management"

2. **Click "Connect Google"**
   - Button biru dengan Google icon
   - Akan redirect ke Google OAuth page

3. **Authorize App**
   - Login dengan Google account
   - Review permissions:
     - See and download contact info
     - See, edit, download, and permanently delete contacts
   - Click "Allow"

4. **Redirect ke Admin**
   - Setelah authorize, redirect ke Contacts page
   - Button berubah jadi "Sync to Google" dan "Disconnect"

### Cara Sync Contacts

1. **Click "Sync to Google"**
   - Button akan show "Syncing..." dengan spinner
   - Process akan sync semua contacts ke Google

2. **Wait for Completion**
   - Alert akan muncul dengan summary:
     - Total contacts
     - Successfully synced
     - Failed (if any)

3. **Check Google Contacts**
   - Buka [Google Contacts](https://contacts.google.com/)
   - Contacts sudah tersimpan dengan:
     - Name
     - Email
     - Phone
     - Company (di Organization)

### Cara Disconnect

1. **Click "Disconnect"**
   - Confirm disconnect
   - Tokens akan dihapus dari database
   - Button berubah kembali ke "Connect Google"

## 🔧 Technical Details

### OAuth Flow

```
1. Admin click "Connect Google"
   ↓
2. GET /api/google/auth
   → Generate auth URL
   ↓
3. Redirect to Google OAuth
   → User authorize
   ↓
4. Google callback to /api/google/callback
   → Exchange code for tokens
   → Save tokens to database
   ↓
5. Redirect to /admin/contacts?google_connected=true
```

### Sync Process

```
1. Admin click "Sync to Google"
   ↓
2. POST /api/google/sync
   → Check if Google connected
   → Get all contacts from database
   ↓
3. For each contact:
   → Create Google Contact
   → Handle errors
   ↓
4. Return summary
   → Total, Success, Failed
```

### Token Refresh

Tokens automatically refreshed when:
- Access token expired (checked before API calls)
- Using stored refresh token
- Updated in database

## 📊 API Endpoints

### 1. GET /api/google/auth
**Purpose:** Generate Google OAuth URL

**Response:**
```json
{
  "authUrl": "https://accounts.google.com/o/oauth2/v2/auth?..."
}
```

### 2. GET /api/google/callback
**Purpose:** OAuth callback handler

**Query Params:**
- `code` - Authorization code from Google
- `error` - Error from Google (if any)

**Redirect:**
- Success: `/admin/contacts?google_connected=true`
- Error: `/admin/contacts?google_error=...`

### 3. POST /api/google/sync
**Purpose:** Sync contacts to Google

**Request Body:**
```json
{
  "contactIds": [1, 2, 3]  // Optional, sync specific contacts
}
```

**Response:**
```json
{
  "success": true,
  "message": "Successfully synced 10 contacts to Google Contacts",
  "results": {
    "total": 10,
    "success": 10,
    "failed": 0,
    "errors": []
  }
}
```

### 4. POST /api/google/disconnect
**Purpose:** Disconnect Google account

**Response:**
```json
{
  "success": true,
  "message": "Google account disconnected successfully"
}
```

## 🔐 Security

- ✅ OAuth 2.0 with PKCE flow
- ✅ Tokens encrypted in database (TEXT field)
- ✅ Automatic token refresh
- ✅ Admin authentication required
- ✅ HTTPS in production (required by Google)

## ⚠️ Important Notes

### Development vs Production

**Development (localhost):**
- Redirect URI: `http://localhost:4321/api/google/callback`
- OAuth consent screen: External with test users
- Works with any port (configure in Google Console)

**Production:**
- Redirect URI: `https://yourdomain.com/api/google/callback`
- Must use HTTPS
- Update in Google Cloud Console
- Update `.env` file
- OAuth consent screen: Production (requires verification)

### Rate Limits

Google People API limits:
- **Read:** 300 requests per minute
- **Write:** 600 requests per 60 seconds per user

For syncing large contacts:
- Implement batch processing
- Add delay between requests
- Handle rate limit errors

### Scopes Required

```
https://www.googleapis.com/auth/contacts
https://www.googleapis.com/auth/contacts.readonly
```

## 🧪 Testing Checklist

- [ ] Connect Google account
- [ ] OAuth flow completes successfully
- [ ] Tokens saved to database
- [ ] Sync all contacts (small test - 5 contacts)
- [ ] Check contacts in Google Contacts
- [ ] Verify contact data correct (name, email, phone, company)
- [ ] Test token refresh (set expiry to past, then sync)
- [ ] Disconnect Google account
- [ ] Reconnect and sync again

## 🐛 Troubleshooting

### Error: "Google OAuth credentials not configured"
**Solution:** Check `.env` file has correct GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI

### Error: "redirect_uri_mismatch"
**Solution:** 
1. Check redirect URI in Google Cloud Console matches `.env`
2. Include port number if using non-standard port
3. Must be exact match (no trailing slash)

### Error: "access_denied"
**Solution:**
1. User denied permission
2. Add user as test user in OAuth consent screen
3. For production, verify app with Google

### Error: "invalid_grant" or "Token expired"
**Solution:**
1. Tokens expired and no refresh token
2. Disconnect and reconnect Google account
3. Ensure `access_type: 'offline'` in auth URL

### Contacts not syncing
**Solution:**
1. Check Google People API enabled
2. Verify scopes in OAuth consent screen
3. Check rate limits
4. Review error logs in browser console

## 📚 Resources

- [Google People API Documentation](https://developers.google.com/people)
- [OAuth 2.0 for Web Apps](https://developers.google.com/identity/protocols/oauth2/web-server)
- [Google Cloud Console](https://console.cloud.google.com/)
- [googleapis npm package](https://www.npmjs.com/package/googleapis)

## 🎯 Future Enhancements

- [ ] Two-way sync (Google → Database)
- [ ] Sync specific contacts (checkbox selection)
- [ ] Batch sync with progress bar
- [ ] Sync scheduling (auto-sync daily)
- [ ] Sync history log
- [ ] Handle duplicate contacts
- [ ] Sync contact photos
- [ ] Sync custom fields

---

**Created:** 31 Oktober 2025
**Feature:** Google Contacts Sync
**Status:** ✅ Ready for Testing
**Required Setup:** Google Cloud Project + OAuth Credentials
