-- إنشاء جدول المديرين (admins)
CREATE TABLE admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- إنشاء جدول الإعدادات (settings)
CREATE TABLE settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    api_key TEXT,
    selected_model VARCHAR(100) DEFAULT 'gpt-4-turbo',
    model_options JSONB DEFAULT '{}',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- إنشاء جدول سجل التحليلات (analysis_logs)
CREATE TABLE analysis_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    original_idea TEXT NOT NULL,
    language VARCHAR(5) DEFAULT 'ar',
    ip_address INET,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- إنشاء جدول نتائج التحليل (analysis_results)
CREATE TABLE analysis_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    analysis_log_id UUID REFERENCES analysis_logs(id),
    analysis_data JSONB NOT NULL,
    is_web_project BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- إنشاء الفهارس
CREATE INDEX idx_analysis_logs_created_at ON analysis_logs(created_at DESC);
CREATE INDEX idx_analysis_logs_language ON analysis_logs(language);
CREATE INDEX idx_analysis_results_log_id ON analysis_results(analysis_log_id);
CREATE INDEX idx_analysis_results_web_project ON analysis_results(is_web_project);
CREATE INDEX idx_analysis_results_created_at ON analysis_results(created_at DESC);

-- منح الصلاحيات
GRANT SELECT ON admins TO anon;
GRANT ALL PRIVILEGES ON admins TO authenticated;

GRANT SELECT ON settings TO anon;
GRANT ALL PRIVILEGES ON settings TO authenticated;

GRANT SELECT ON analysis_logs TO anon;
GRANT ALL PRIVILEGES ON analysis_logs TO authenticated;

GRANT SELECT ON analysis_results TO anon;
GRANT ALL PRIVILEGES ON analysis_results TO authenticated;

-- البيانات الأولية
INSERT INTO admins (username, password_hash) 
VALUES ('admin', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'); -- password: password

INSERT INTO settings (selected_model, model_options) 
VALUES ('gpt-4-turbo', '{"temperature": 0.7, "max_tokens": 2000}');