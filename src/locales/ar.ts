export const ar = {
  // Navigation
  home: 'الرئيسية',
  navigation: {
    admin: 'لوحة التحكم',
    stats: 'الإحصائيات'
  },
  login: 'تسجيل الدخول',
  logout: 'تسجيل الخروج',
  
  // Main Interface
  main: {
    title: 'تحليل الأفكار الذكي',
    subtitle: 'اكتشف إمكانيات فكرتك مع تحليل شامل ومفصل',
    analysisMode: 'وضع التحليل',
    interactiveMode: 'التحليل التفاعلي',
    interactiveModeDesc: 'تحليل مفصل مع أسئلة تفاعلية لفهم أفضل لمشروعك',
    quickMode: 'التحليل السريع',
    quickModeDesc: 'تحليل سريع وشامل لفكرتك في دقائق معدودة',
    placeholder: 'اكتب فكرتك هنا... (مثال: تطبيق توصيل طعام، متجر إلكتروني، خدمة تنظيف)',
    analyze: 'تحليل الفكرة',
    analyzing: 'جاري التحليل...',
    minLength: 'يجب أن تكون الفكرة أكثر من 10 أحرف',
    maxLength: 'يجب أن تكون الفكرة أقل من 2000 حرف'
  },
  
  // Legacy keys for backward compatibility
  title: 'تحليل الأفكار الذكي',
  subtitle: 'اكتشف إمكانيات فكرتك مع تحليل شامل ومفصل',
  stats: 'الإحصائيات',
  ideaPlaceholder: 'اكتب فكرتك هنا... (مثال: تطبيق توصيل طعام، متجر إلكتروني، خدمة تنظيف)',
  quickAnalysis: 'تحليل سريع',
  interactiveAnalysis: 'تحليل تفاعلي',
  analyzing: 'جاري التحليل...',
  
  // Analysis Steps
  analysisSteps: {
    analyzing: 'جاري التحليل...',
    stepProgress: 'الخطوة {{current}} من {{total}}',
    marketAnalysis: {
      title: 'تحليل السوق',
      description: 'تحليل حجم السوق والاتجاهات الحالية'
    },
    competitorAnalysis: {
      title: 'تحليل المنافسين',
      description: 'تحليل المنافسين الرئيسيين ونقاط القوة والضعف'
    },
    targetAudience: {
      title: 'الجمهور المستهدف',
      description: 'تحديد الجمهور المستهدف والخصائص'
    },
    feasibilityStudy: {
      title: 'دراسة الجدوى',
      description: 'تقييم الجدوى المالية والتقنية'
    },
    revenueModel: {
      title: 'نموذج الإيرادات',
      description: 'تحليل مصادر الإيرادات المحتملة'
    },
    recommendations: {
      title: 'التوصيات',
      description: 'وضع التوصيات النهائية والخطوات التالية'
    },
    // Legacy keys for backward compatibility
    marketAnalysisDesc: 'تحليل حجم السوق والاتجاهات الحالية',
    competitorAnalysisDesc: 'تحليل المنافسين الرئيسيين ونقاط القوة والضعف',
    targetAudienceDesc: 'تحديد الجمهور المستهدف والخصائص',
    feasibilityStudyDesc: 'تقييم الجدوى المالية والتقنية',
    revenueModelDesc: 'تحليل مصادر الإيرادات المحتملة',
    recommendationsDesc: 'وضع التوصيات النهائية والخطوات التالية'
  },
  
  // Interactive Analysis
  interactive: {
    title: 'التحليل التفاعلي',
    subtitle: 'ساعدنا في فهم مشروعك بشكل أفضل من خلال الإجابة على بعض الأسئلة',
    next: 'التالي',
    previous: 'السابق',
    skip: 'تخطي',
    finish: 'إنهاء',
    step: 'الخطوة',
    of: 'من',
    
    steps: {
      personal: 'المعلومات الشخصية',
      business: 'تفاصيل المشروع',
      technical: 'المتطلبات التقنية',
      goals: 'الأهداف والجدول الزمني'
    },
    
    questions: {
      name: {
        label: 'ما اسمك؟',
        placeholder: 'أدخل اسمك'
      },
      targetAudience: {
        label: 'من هو جمهورك المستهدف؟',
        placeholder: 'مثال: الشباب المهنيون، الشركات الصغيرة، الطلاب'
      },
      budget: {
        label: 'ما هي ميزانيتك المتوقعة؟',
        placeholder: 'مثال: 1000-5000 دولار، 10000+ دولار، ميزانية محدودة'
      },
      location: {
        label: 'ما هو موقع السوق المستهدف؟',
        placeholder: 'مثال: محلي، وطني، دولي'
      },
      timeline: {
        label: 'ما هو الجدول الزمني المتوقع؟',
        placeholder: 'مثال: 1-3 أشهر، 6 أشهر، سنة واحدة'
      },
      experience: {
        label: 'ما هو مستوى خبرتك؟',
        placeholder: 'مثال: مبتدئ، متوسط، خبير'
      },
      goals: {
        label: 'ما هي أهدافك الرئيسية؟',
        placeholder: 'مثال: توليد الإيرادات، بناء الوعي بالعلامة التجارية، حل مشكلة'
      }
    },
    
    buttons: {
      next: 'التالي',
      previous: 'السابق',
      analyze: 'تحليل المشروع',
      analyzing: 'جاري التحليل...',
      back: 'العودة لإدخال الفكرة'
    },
    
    validation: {
      required: 'هذا الحقل مطلوب',
      nameMin: 'الاسم يجب أن يكون على الأقل حرفين'
    }
  },
  
  // Analysis Results
  results: {
    backToHome: 'العودة للرئيسية',
    analysisReport: 'تقرير التحليل',
    summary: 'الملخص',
    marketAnalysis: 'تحليل السوق',
    technicalFeasibility: 'الجدوى التقنية',
    financialProjection: 'التوقعات المالية',
    risks: 'المخاطر المحتملة',
    recommendations: 'التوصيات',
    overallScore: 'التقييم العام',
    snapWebSuitable: 'مناسبة لتطوير SnapWeb',
    suitable: 'مناسب لتطوير الويب',
    notSuitable: 'غير مناسب لتطوير الويب',
    buildWithSnapWeb: 'ابدأ البناء مع SnapWeb',
    copy: 'نسخ',
    copied: 'تم النسخ!',
    downloadReport: 'تحميل التقرير',
    outOf10: 'من 10',
    outOf: 'من أصل'
  },
  
  // Admin Dashboard
  admin: {
    title: 'لوحة التحكم',
    apiSettings: 'إعدادات OpenRouter API',
    howToGetKey: 'كيفية الحصول على مفتاح OpenRouter API:',
    step1: 'زيارة موقع OpenRouter:',
    step2: 'إنشاء حساب أو تسجيل الدخول',
    step3: 'الذهاب إلى صفحة "Keys" في لوحة التحكم',
    step4: 'النقر على "Create Key" لإنشاء مفتاح API جديد',
    step5: 'نسخ المفتاح ولصقه أدناه (يبدأ بـ sk-or-)',
    tip: 'نصيحة: يمكنك البدء بالنماذج المجانية لاختبار الخدمة',
    apiKey: 'مفتاح API',
    configured: '***تم التكوين***',
    save: 'حفظ',
    test: 'اختبار',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    loginButton: 'تسجيل الدخول',
    invalidCredentials: 'بيانات الدخول غير صحيحة'
  },
  
  // Admin Login
  adminLogin: {
    title: 'تسجيل دخول المدير',
    subtitle: 'الوصول إلى لوحة تحكم SnapWay',
    email: 'عنوان البريد الإلكتروني',
    password: 'كلمة المرور',
    login: 'تسجيل الدخول',
    loggingIn: 'جاري تسجيل الدخول...',
    emailRequired: 'البريد الإلكتروني مطلوب',
    passwordRequired: 'كلمة المرور مطلوبة',
    invalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
    loginSuccess: 'تم تسجيل الدخول بنجاح!'
  },
  
  // Loading Messages
  loading: {
    analyzing: 'جاري تحليل فكرتك...',
    processing: 'جاري المعالجة...',
    saving: 'جاري الحفظ...',
    loading: 'جاري التحميل...'
  },
  
  // Error Messages
  error: {
    analysisError: 'فشل في تحليل الفكرة. يرجى المحاولة مرة أخرى.',
    analysisStepsError: 'حدث خطأ أثناء عرض خطوات التحليل',
    errorOccurred: 'حدث خطأ',
    networkError: 'خطأ في الشبكة. يرجى التحقق من الاتصال.',
    serverError: 'خطأ في الخادم. يرجى المحاولة لاحقاً.',
    validationError: 'يرجى التحقق من المدخلات والمحاولة مرة أخرى.'
  },
  
  // Success Messages
  success: {
    analysisSaved: 'تم حفظ التحليل بنجاح!',
    settingsSaved: 'تم حفظ الإعدادات بنجاح!',
    apiKeyConnected: 'تم ربط مفتاح API بنجاح!',
    operationCompleted: 'تمت العملية بنجاح!'
  },
  
  // Not Found Page
  notFound: {
    title: '404 - الصفحة غير موجودة',
    subtitle: 'الصفحة التي تبحث عنها غير موجودة.',
    description: 'ربما تم نقلها أو حذفها أو أنك أدخلت رابطاً خاطئاً.',
    goBack: 'العودة'
  },
  
  // Status Messages
  status: {
    analyzing: 'جاري التحليل...',
    completed: 'مكتمل',
    failed: 'فشل',
    pending: 'في الانتظار',
    loading: 'جاري التحميل...',
    success: 'نجح',
    error: 'خطأ',
    saved: 'تم الحفظ',
    deleted: 'تم الحذف',
    updated: 'تم التحديث',
    analysisError: 'فشل في تحليل الفكرة. يرجى المحاولة مرة أخرى.',
    analysisStepsError: 'حدث خطأ أثناء عرض خطوات التحليل',
    errorOccurred: 'حدث خطأ',
    apiKeyConnected: 'تم ربط مفتاح API بنجاح!',
    inProgress: 'قيد التنفيذ...',
    stepProgress: 'الخطوة {{current}} من {{total}}'
  },

  // Analysis
  analysis: {
    duration: 'التحليل يستغرق عادة 2-3 دقائق',
    analyzing: 'جاري تحليل فكرتك...',
    stepProgress: 'الخطوة {{current}} من {{total}}',
    completed: 'مكتمل',
    inProgress: 'قيد التنفيذ...',
    pending: 'في الانتظار'
  },

  // Common
  common: {
    yes: 'نعم',
    no: 'لا',
    ok: 'حسناً',
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    close: 'إغلاق',
    save: 'حفظ',
    delete: 'حذف',
    edit: 'تعديل',
    add: 'إضافة',
    remove: 'إزالة',
    search: 'بحث',
    filter: 'تصفية',
    sort: 'ترتيب',
    export: 'تصدير',
    import: 'استيراد',
    refresh: 'تحديث',
    back: 'رجوع',
    next: 'التالي',
    previous: 'السابق',
    submit: 'إرسال',
    reset: 'إعادة تعيين',
    clear: 'مسح',
    changeLanguage: 'تغيير اللغة',
    select: 'اختيار',
    selectAll: 'اختيار الكل',
    deselectAll: 'إلغاء اختيار الكل'
  }
};

export type TranslationKeys = typeof ar;