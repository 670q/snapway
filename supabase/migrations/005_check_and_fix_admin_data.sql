-- فحص وإصلاح بيانات المدير
-- التحقق من البيانات الحالية وإضافة العمود المفقود

-- إضافة عمود name إذا لم يكن موجوداً
ALTER TABLE admins ADD COLUMN IF NOT EXISTS name VARCHAR(255);

-- عرض البيانات الحالية للمدير
SELECT id, email, username, name, password_hash, created_at, updated_at FROM admins;

-- حذف البيانات القديمة
DELETE FROM admins;

-- إدراج بيانات المدير الجديدة مع كلمة مرور مشفرة
INSERT INTO admins (email, username, name, password_hash, created_at, updated_at)
VALUES (
  'admin@snapway.com',
  'admin',
  'System Administrator',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- كلمة المرور: password
  NOW(),
  NOW()
);

-- التحقق من البيانات بعد الإدراج
SELECT id, email, username, name, password_hash, created_at, updated_at FROM admins;

-- منح الصلاحيات للأدوار
GRANT SELECT, INSERT, UPDATE, DELETE ON admins TO authenticated;
GRANT SELECT ON admins TO anon;