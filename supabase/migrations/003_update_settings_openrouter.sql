-- تحديث جدول الإعدادات لدعم OpenRouter API

-- إضافة الأعمدة الجديدة إلى جدول settings
ALTER TABLE settings 
ADD COLUMN IF NOT EXISTS key VARCHAR(100) UNIQUE,
ADD COLUMN IF NOT EXISTS value TEXT,
ADD COLUMN IF NOT EXISTS description TEXT;

-- حذف البيانات القديمة
DELETE FROM settings;

-- إضافة البيانات الجديدة
INSERT INTO settings (key, value, description) VALUES 
('openrouter_api_key', '', 'مفتاح API الخاص بـ OpenRouter'),
('ai_model', 'openai/gpt-4o-mini', 'النموذج المحدد للذكاء الاصطناعي'),
('available_models', '["openai/gpt-4o-mini", "openai/gpt-4o", "anthropic/claude-3-sonnet", "anthropic/claude-3-haiku", "google/gemini-pro", "meta-llama/llama-3-70b-instruct"]', 'النماذج المتاحة للاستخدام'),
('temperature', '0.7', 'درجة الحرارة للنموذج'),
('max_tokens', '2000', 'الحد الأقصى للرموز');

-- إنشاء فهرس على العمود key
CREATE INDEX IF NOT EXISTS idx_settings_key ON settings(key);

-- منح الصلاحيات
GRANT SELECT ON settings TO anon;
GRANT ALL PRIVILEGES ON settings TO authenticated;