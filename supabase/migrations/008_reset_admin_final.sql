-- حذف جميع البيانات القديمة
TRUNCATE TABLE admins RESTART IDENTITY CASCADE;

-- إدراج بيانات المدير الجديدة
-- كلمة المرور: password
-- Hash: $2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi
INSERT INTO admins (email, username, name, password_hash, created_at, updated_at)
VALUES (
  'admin@snapway.com',
  'admin',
  'System Administrator',
  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  NOW(),
  NOW()
);

-- التحقق من البيانات المدرجة
SELECT 
  id,
  email,
  username,
  name,
  LENGTH(password_hash) as password_length,
  created_at
FROM admins
WHERE email = 'admin@snapway.com';

-- منح الصلاحيات
GRANT ALL PRIVILEGES ON admins TO authenticated;
GRANT SELECT ON admins TO anon;

-- تمكين RLS إذا لم يكن مفعلاً
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- إنشاء policy للسماح للمديرين بالوصول
DROP POLICY IF EXISTS "Allow admin access" ON admins;
CREATE POLICY "Allow admin access" ON admins
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- policy للقراءة العامة (للتحقق من تسجيل الدخول)
DROP POLICY IF EXISTS "Allow login check" ON admins;
CREATE POLICY "Allow login check" ON admins
  FOR SELECT
  TO anon
  USING (true);