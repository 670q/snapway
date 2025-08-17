-- التحقق من بيانات المدير وإضافة المدير الصحيح

-- عرض جميع المديرين الموجودين
SELECT 
    id,
    username,
    email,
    created_at,
    updated_at,
    CASE 
        WHEN password_hash IS NOT NULL THEN 'موجودة'
        ELSE 'غير موجودة'
    END as password_status
FROM admins;

-- حذف المديرين الموجودين (إذا لزم الأمر)
-- DELETE FROM admins;

-- إضافة المدير الصحيح مع الإيميل وكلمة المرور المطلوبة
INSERT INTO admins (username, email, password_hash) 
VALUES (
    'admin',
    'admin@snapway.com',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'
) 
ON CONFLICT (email) DO UPDATE SET
    username = EXCLUDED.username,
    password_hash = EXCLUDED.password_hash,
    updated_at = now();

-- التحقق من النتيجة
SELECT 
    id,
    username,
    email,
    created_at,
    updated_at,
    CASE 
        WHEN password_hash IS NOT NULL THEN 'موجودة'
        ELSE 'غير موجودة'
    END as password_status
FROM admins
WHERE email = 'admin@snapway.com';

-- ملاحظة: كلمة المرور المشفرة أعلاه تمثل كلمة المرور "password"