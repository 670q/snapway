-- تحديث جدول المديرين لدعم البريد الإلكتروني
ALTER TABLE admins ADD COLUMN email VARCHAR(255) UNIQUE;
ALTER TABLE admins ALTER COLUMN username DROP NOT NULL;
ALTER TABLE admins DROP CONSTRAINT IF EXISTS admins_username_key;

-- تحديث المدير الحالي ليكون له بريد إلكتروني
UPDATE admins SET email = 'admin@snapway.com' WHERE username = 'admin';

-- إضافة المستخدم الجديد
INSERT INTO admins (email, username, password_hash) 
VALUES ('anasm5666@gmail.com', 'anasm5666', '$2a$10$8.QnH8ZM0dgBHlFfHVRKN..2SkDgRiyUuSb/hisvG01Dp8O1DnaoG');

-- إنشاء فهرس جديد للبريد الإلكتروني
CREATE UNIQUE INDEX idx_admins_email ON admins(email) WHERE email IS NOT NULL;