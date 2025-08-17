# وثيقة الهندسة المعمارية التقنية - SnapWay

## 1. تصميم الهندسة المعمارية

```mermaid
graph TD
    A[متصفح المستخدم] --> B[تطبيق React Frontend]
    B --> C[Express.js Backend]
    C --> D[قاعدة بيانات Supabase]
    C --> E[OpenRouter API]
    C --> F[Redis Cache]

    subgraph "طبقة الواجهة الأمامية"
        B
    end

    subgraph "طبقة الخادم الخلفي"
        C
        F
    end

    subgraph "طبقة البيانات"
        D
    end

    subgraph "الخدمات الخارجية"
        E
    end
```

## 2. وصف التقنيات

* الواجهة الأمامية: React\@18 + TypeScript + Tailwind CSS + Vite

* الخادم الخلفي: Express.js\@4 + TypeScript + JWT للمصادقة

* قاعدة البيانات: Supabase (PostgreSQL)

* التخزين المؤقت: Redis للتخزين المؤقت لنتائج التحليل

* الذكاء الاصطناعي: OpenRouter API

## 3. تعريفات المسارات

| المسار           | الغرض                                             |
| ---------------- | ------------------------------------------------- |
| /                | الصفحة الرئيسية، عرض واجهة إدخال الأفكار وتحليلها |
| /admin/login     | صفحة تسجيل دخول المدير                            |
| /admin/dashboard | لوحة تحكم المدير لإدارة الإعدادات والإحصائيات     |
| /admin/settings  | صفحة إعدادات API Keys ونماذج الذكاء الاصطناعي     |
| /admin/analytics | صفحة الإحصائيات والتقارير التفصيلية               |

## 4. تعريفات API

### 4.1 واجهات برمجة التطبيقات الأساسية

**تحليل الأفكار**

```
POST /api/analyze
```

الطلب:

| اسم المعامل | نوع المعامل | مطلوب | الوصف                          |
| ----------- | ----------- | ----- | ------------------------------ |
| idea        | string      | true  | نص فكرة المشروع المراد تحليلها |
| language    | string      | false | لغة التحليل (ar/en)            |

الاستجابة:

| اسم المعامل  | نوع المعامل | الوصف                         |
| ------------ | ----------- | ----------------------------- |
| success      | boolean     | حالة نجاح العملية             |
| analysis     | object      | كائن يحتوي على تفاصيل التحليل |
| isWebProject | boolean     | هل المشروع تقني يحتاج SnapWeb |

مثال:

```json
{
  "idea": "تطبيق توصيل طعام بالذكاء الاصطناعي",
  "language": "ar"
}
```

**مصادقة المدير**

```
POST /api/admin/login
```

الطلب:

| اسم المعامل | نوع المعامل | مطلوب | الوصف        |
| ----------- | ----------- | ----- | ------------ |
| username    | string      | true  | اسم المستخدم |
| password    | string      | true  | كلمة المرور  |

الاستجابة:

| اسم المعامل | نوع المعامل | الوصف                  |
| ----------- | ----------- | ---------------------- |
| success     | boolean     | حالة نجاح تسجيل الدخول |
| token       | string      | رمز JWT للمصادقة       |

**إدارة الإعدادات**

```
PUT /api/admin/settings
```

الطلب:

| اسم المعامل | نوع المعامل | مطلوب | الوصف                          |
| ----------- | ----------- | ----- | ------------------------------ |
| apiKey      | string      | false | مفتاح OpenRouter API           |
| model       | string      | false | نموذج الذكاء الاصطناعي المختار |

**الإحصائيات**

```
GET /api/admin/analytics
```

الاستجابة:

| اسم المعامل       | نوع المعامل | الوصف                |
| ----------------- | ----------- | -------------------- |
| totalAnalyses     | number      | إجمالي عدد التحليلات |
| dailyUsage        | array       | الاستخدام اليومي     |
| popularCategories | array       | الفئات الأكثر شيوعاً |

## 5. مخطط هندسة الخادم

```mermaid
graph TD
    A[العميل / الواجهة الأمامية] --> B[طبقة التحكم]
    B --> C[طبقة الخدمات]
    C --> D[طبقة المستودع]
    D --> E[(قاعدة البيانات)]
    
    C --> F[خدمة OpenRouter]
    C --> G[خدمة التخزين المؤقت]
    G --> H[(Redis)]

    subgraph الخادم
        B
        C
        D
        G
    end
```

## 6. نموذج البيانات

### 6.1 تعريف نموذج البيانات

```mermaid
erDiagram
    ADMIN ||--o{ SETTINGS : manages
    ANALYSIS_LOG ||--o{ ANALYSIS_RESULT : contains
    
    ADMIN {
        uuid id PK
        string username
        string password_hash
        timestamp created_at
        timestamp updated_at
    }
    
    SETTINGS {
        uuid id PK
        string api_key
        string selected_model
        json model_options
        timestamp updated_at
    }
    
    ANALYSIS_LOG {
        uuid id PK
        text original_idea
        string language
        string ip_address
        timestamp created_at
    }
    
    ANALYSIS_RESULT {
        uuid id PK
        uuid analysis_log_id FK
        json analysis_data
        boolean is_web_project
        timestamp created_at
    }
```

### 6.2 لغة تعريف البيانات

**جدول المديرين (admins)**

```sql
-- إنشاء الجدول
CREATE TABLE admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- منح الصلاحيات
GRANT SELECT ON admins TO anon;
GRANT ALL PRIVILEGES ON admins TO authenticated;

-- البيانات الأولية
INSERT INTO admins (username, password_hash) 
VALUES ('admin', '$2b$10$example_hashed_password');
```

**جدول الإعدادات (settings)**

```sql
-- إنشاء الجدول
CREATE TABLE settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    api_key TEXT,
    selected_model VARCHAR(100) DEFAULT 'gpt-4-turbo',
    model_options JSONB DEFAULT '{}',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- منح الصلاحيات
GRANT SELECT ON settings TO anon;
GRANT ALL PRIVILEGES ON settings TO authenticated;

-- البيانات الأولية
INSERT INTO settings (selected_model, model_options) 
VALUES ('gpt-4-turbo', '{"temperature": 0.7, "max_tokens": 2000}');
```

**جدول سجل التحليلات (analysis\_logs)**

```sql
-- إنشاء الجدول
CREATE TABLE analysis_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    original_idea TEXT NOT NULL,
    language VARCHAR(5) DEFAULT 'ar',
    ip_address INET,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- إنشاء الفهارس
CREATE INDEX idx_analysis_logs_created_at ON analysis_logs(created_at DESC);
CREATE INDEX idx_analysis_logs_language ON analysis_logs(language);

-- منح الصلاحيات
GRANT SELECT ON analysis_logs TO anon;
GRANT ALL PRIVILEGES ON analysis_logs TO authenticated;
```

**جدول نتائج التحليل (analysis\_results)**

```sql
-- إنشاء الجدول
CREATE TABLE analysis_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    analysis_log_id UUID REFERENCES analysis_logs(id),
    analysis_data JSONB NOT NULL,
    is_web_project BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- إنشاء الفهارس
CREATE INDEX idx_analysis_results_log_id ON analysis_results(analysis_log_id);
CREATE INDEX idx_analysis_results_web_project ON analysis_results(is_web_project);
CREATE INDEX idx_analysis_results_created_at ON analysis_results(created_at DESC);

-- منح الصلاحيات
GRANT SELECT ON analysis_results TO anon;
GRANT ALL PRIVILEGES ON analysis_results TO authenticated;
```

