-- إصلاح نهائي لمشكلة تسجيل الدخول للمدير
-- حذف البيانات القديمة وإدراج بيانات جديدة صحيحة

-- حذف جميع البيانات القديمة
DELETE FROM admins;

-- إدراج بيانات المدير مع كلمة مرور مشفرة بشكل صحيح
-- كلمة المرور: password
INSERT INTO admins (email, username, name, password_hash, created_at, updated_at)
VALUES (
  'admin@snapway.com',
  'admin',
  'System Administrator',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  NOW(),
  NOW()
);

-- التحقق من البيانات المدرجة
SELECT 
  id,
  email,
  username,
  name,
  password_hash,
  created_at,
  updated_at
FROM admins
WHERE email = 'admin@snapway.com';

-- التأكد من وجود البيانات
SELECT COUNT(*) as admin_count FROM admins;

-- منح الصلاحيات المطلوبة
GRANT ALL PRIVILEGES ON admins TO authenticated;
GRANT SELECT ON admins TO anon;