-- Check current settings data
SELECT key, 
       CASE 
         WHEN key = 'openrouter_api_key' THEN 
           CASE 
             WHEN value IS NOT NULL AND value != '' THEN 'sk-***' || RIGHT(value, 4)
             ELSE 'NOT SET'
           END
         ELSE value
       END as masked_value,
       description,
       updated_at
FROM settings 
ORDER BY key;

-- Check specifically for openrouter_api_key
SELECT 
  CASE 
    WHEN EXISTS (SELECT 1 FROM settings WHERE key = 'openrouter_api_key' AND value IS NOT NULL AND value != '') 
    THEN 'API Key is configured'
    ELSE 'API Key is NOT configured'
  END as api_key_status;