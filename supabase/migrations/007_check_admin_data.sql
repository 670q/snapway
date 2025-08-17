-- التحقق من البيانات الموجودة في جدول المديرين
SELECT 
  id,
  email,
  username,
  name,
  password_hash,
  created_at,
  updated_at
FROM admins;

-- عدد المديرين
SELECT COUNT(*) as total_admins FROM admins;

-- التحقق من وجود المدير المطلوب
SELECT 
  email,
  username,
  name,
  LENGTH(password_hash) as password_length
FROM admins 
WHERE email = 'admin@snapway.com';