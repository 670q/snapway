-- Check current API key data in settings table
SELECT 
  key,
  CASE 
    WHEN key = 'openrouter_api_key' AND value IS NOT NULL AND value != '' THEN 
      'sk-***' || RIGHT(value, 4)
    WHEN key = 'openrouter_api_key' THEN 
      'NOT SET'
    ELSE value
  END as masked_value,
  description,
  updated_at
FROM settings 
WHERE key = 'openrouter_api_key'
ORDER BY updated_at DESC;

-- Check if API key exists and is valid
SELECT 
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM settings 
      WHERE key = 'openrouter_api_key' 
      AND value IS NOT NULL 
      AND value != '' 
      AND value LIKE 'sk-%'
    ) THEN 'API Key is properly configured'
    ELSE 'API Key is missing or invalid'
  END as status;

-- Show all settings for debugging
SELECT 
  key,
  CASE 
    WHEN key LIKE '%key%' OR key LIKE '%secret%' THEN 
      CASE 
        WHEN value IS NOT NULL AND value != '' THEN '***CONFIGURED***'
        ELSE 'NOT SET'
      END
    ELSE value
  END as safe_value,
  description,
  updated_at
FROM settings 
ORDER BY key;