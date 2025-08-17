-- فحص البيانات الحالية في جدول الإعدادات
SELECT * FROM settings WHERE key = 'openrouter_api_key';

-- عرض جميع الإعدادات الحالية
SELECT key, 
       CASE 
         WHEN key = 'openrouter_api_key' AND value IS NOT NULL AND value != '' 
         THEN CONCAT('***', RIGHT(value, 4))
         ELSE value 
       END as masked_value,
       description,
       updated_at
FROM settings 
ORDER BY key;