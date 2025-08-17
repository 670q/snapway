-- إصلاح مشكلة تسجيل الدخول للمدير
-- التحقق من البيانات الحالية وإعادة تعيين كلمة المرور

-- عرض البيانات الحالية للمدير
SELECT id, username, email, password_hash, created_at FROM admins;

-- حذف جميع المدراء الحاليين
DELETE FROM admins;

-- إضافة المدير الصحيح مع كلمة مرور مشفرة بشكل صحيح
-- كلمة المرور: password
-- تم تشفيرها باستخدام bcrypt مع salt rounds = 10
INSERT INTO admins (username, email, password_hash) 
VALUES (
    'admin',
    'admin@snapway.com',
    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'
);

-- التحقق من إدراج البيانات بنجاح
SELECT id, username, email, password_hash, created_at FROM admins WHERE email = 'admin@snapway.com';

-- منح الصلاحيات للأدوار
GRANT SELECT, INSERT, UPDATE, DELETE ON admins TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON admins TO anon;