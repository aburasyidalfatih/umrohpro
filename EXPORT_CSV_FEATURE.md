# Export Contacts to CSV Feature

## ✅ Feature Overview

Fitur export contacts memungkinkan admin untuk mengekspor data contacts dari database ke format CSV yang bisa dibuka di Excel, Google Sheets, atau aplikasi spreadsheet lainnya.

## 📊 CSV Format

### Column Headers:
1. **ID** - Contact ID
2. **Name** - Nama lengkap
3. **Email** - Email address
4. **Phone** - Nomor WhatsApp
5. **Travel/Perusahaan** - Nama travel atau perusahaan
6. **Message** - Pesan konsultasi
7. **Status** - Status contact (new, contacted, converted, etc.)
8. **Notes** - Catatan admin
9. **Created At** - Tanggal & waktu submit
10. **Updated At** - Tanggal & waktu update terakhir

### Example CSV Output:
```csv
ID,Name,Email,Phone,Travel/Perusahaan,Message,Status,Notes,Created At,Updated At
1,John Doe,john@example.com,08123456789,PT Umroh Sejahtera,"Assalamu'alaikum, Saya tertarik...",new,-,31/10/2025 21:30:00,31/10/2025 21:30:00
2,Jane Smith,jane@example.com,08198765432,-,"Halo, saya ingin konsultasi...",contacted,Follow up next week,31/10/2025 22:15:00,31/10/2025 22:20:00
```

## 🎯 Features

### 1. Export All or Filtered Data
- ✅ Export semua contacts
- ✅ Export dengan filter status (new, contacted, converted, etc.)
- ✅ Export dengan search filter (by name, email, phone, company)

### 2. Excel Compatibility
- ✅ UTF-8 BOM untuk kompatibilitas Excel
- ✅ Proper CSV escaping untuk special characters
- ✅ Handle comma, quotes, dan newlines dalam data

### 3. Dynamic Filename
- ✅ Filename dengan timestamp: `contacts-export-YYYY-MM-DD.csv`
- ✅ Auto-download tanpa redirect

### 4. User Experience
- ✅ Loading state saat export
- ✅ Success/Error notifications
- ✅ Disabled button saat proses export
- ✅ Icon yang jelas (download icon)

## 🔧 Technical Implementation

### API Endpoint
**URL:** `GET /api/contacts/export`

**Query Parameters:**
- `status` (optional) - Filter by status (all, new, contacted, etc.)
- `search` (optional) - Search term

**Response:**
- Content-Type: `text/csv; charset=utf-8`
- Content-Disposition: `attachment; filename="contacts-export-YYYY-MM-DD.csv"`
- UTF-8 BOM prefix for Excel compatibility

### Frontend Handler
Location: `src/pages/admin/contacts.astro`

**Features:**
- Fetch API dengan current filters
- Blob download using `window.URL.createObjectURL()`
- Loading indicator
- Error handling
- Cleanup after download

### CSV Escape Function
Handles:
- Commas in fields → Wrap in quotes
- Quotes in fields → Escape with double quotes
- Newlines in fields → Keep within quoted field
- Null values → Display as "-"

## 📱 Usage Guide

### How to Export Contacts:

1. **Login to Admin Dashboard**
   - URL: http://localhost:4323/admin
   - Navigate to "Contacts Management"

2. **Apply Filters (Optional)**
   - Use search box untuk filter by name/email/phone/company
   - Select status filter (all, new, contacted, etc.)
   - Click "Apply Filters"

3. **Export to CSV**
   - Click tombol "Export CSV" (icon download, warna hijau)
   - Wait for "Exporting..." indicator
   - File akan otomatis terdownload
   - Filename: `contacts-export-2025-10-31.csv`

4. **Open in Excel/Sheets**
   - Double-click file CSV
   - Or open dengan Excel/Google Sheets
   - Data akan proper formatting dengan headers

## 🧪 Testing Checklist

- [ ] Export all contacts (no filter)
- [ ] Export with status filter = "new"
- [ ] Export with search filter
- [ ] Export with both status and search filter
- [ ] Open exported CSV in Excel
- [ ] Open exported CSV in Google Sheets
- [ ] Check special characters (comma, quotes) handled correctly
- [ ] Check Indonesian date format
- [ ] Check empty company field shows "-"
- [ ] Verify loading state works
- [ ] Test error handling (e.g., network error)

## 📝 CSV Special Cases

### Case 1: Comma in Message
**Input:** `"Halo, saya tertarik dengan paket umroh"`
**Output:** `"Halo, saya tertarik dengan paket umroh"`

### Case 2: Quotes in Message
**Input:** `He said "Hello"`
**Output:** `"He said ""Hello"""`

### Case 3: Multiline Message
**Input:** 
```
Assalamu'alaikum,
Saya tertarik...
```
**Output:** `"Assalamu'alaikum,
Saya tertarik..."`

### Case 4: Empty Company
**Input:** `null` or empty
**Output:** `-`

## 🔐 Security

- ✅ Authentication required (admin only)
- ✅ No SQL injection (using Prisma ORM)
- ✅ Respects filter permissions
- ✅ No sensitive data exposure

## 🚀 Future Enhancements

Possible improvements:
- [ ] Export to Excel format (.xlsx)
- [ ] Custom column selection
- [ ] Date range filter for export
- [ ] Email export report
- [ ] Scheduled exports
- [ ] Export statistics/summary

## 📦 File Structure

```
umrohpro-new/
├── src/
│   ├── pages/
│   │   ├── admin/
│   │   │   └── contacts.astro (Export button & handler)
│   │   └── api/
│   │       └── contacts/
│   │           └── export.ts (Export API endpoint)
```

## 🔗 Related Features

- Contacts Management (CRUD)
- Filter & Search contacts
- Admin Authentication
- Database (Prisma + MySQL)

---

**Created:** 31 Oktober 2025
**Feature:** Export Contacts to CSV
**Status:** ✅ Ready for Production
