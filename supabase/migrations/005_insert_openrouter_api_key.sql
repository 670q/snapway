-- إدراج مفتاح OpenRouter API المقدم من المستخدم
INSERT INTO settings (key, value, description) 
VALUES (
  'openrouter_api_key', 
  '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',
  'OpenRouter API key for AI model access'
)
ON CONFLICT (key) 
DO UPDATE SET 
  value = EXCLUDED.value,
  updated_at = now();

-- التحقق من أن المفتاح تم حفظه بنجاح
SELECT 
  key,
  CASE 
    WHEN key = 'openrouter_api_key' AND value IS NOT NULL AND value != '' 
    THEN CONCAT('***', RIGHT(value, 4))
    ELSE value 
  END as masked_value,
  description,
  updated_at
FROM settings 
WHERE key = 'openrouter_api_key';