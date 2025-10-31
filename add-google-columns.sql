-- Add missing Google OAuth columns to the admins table
ALTER TABLE admins 
ADD COLUMN IF NOT EXISTS googleAccessToken TEXT,
ADD COLUMN IF NOT EXISTS googleRefreshToken TEXT,
ADD COLUMN IF NOT EXISTS googleTokenExpiry DATETIME,
ADD COLUMN IF NOT EXISTS lastGoogleSync DATETIME;
