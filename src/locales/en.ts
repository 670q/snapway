export const en = {
  // Navigation
  home: 'Home',
  navigation: {
    admin: 'Admin Dashboard',
    stats: 'Statistics'
  },
  login: 'Login',
  logout: 'Logout',
  
  // Main Interface
  main: {
    title: 'Smart Idea Analysis',
    subtitle: 'Discover your idea\'s potential with comprehensive and detailed analysis',
    analysisMode: 'Analysis Mode',
    interactiveMode: 'Interactive Analysis',
    interactiveModeDesc: 'Detailed analysis with interactive questions for better understanding of your project',
    quickMode: 'Quick Analysis',
    quickModeDesc: 'Fast and comprehensive analysis of your idea in minutes',
    placeholder: 'Write your idea here... (Example: food delivery app, e-commerce store, cleaning service)',
    analyze: 'Analyze Idea',
    analyzing: 'Analyzing...',
    minLength: 'Idea must be more than 10 characters',
    maxLength: 'Idea must be less than 2000 characters'
  },
  
  // Legacy keys for backward compatibility
  title: 'Smart Idea Analysis',
  subtitle: 'Discover your idea\'s potential with comprehensive and detailed analysis',
  stats: 'Statistics',
  ideaPlaceholder: 'Write your idea here... (Example: food delivery app, e-commerce store, cleaning service)',
  quickAnalysis: 'Quick Analysis',
  interactiveAnalysis: 'Interactive Analysis',
  analyzing: 'Analyzing...',
  
  // Analysis Steps
  analysisSteps: {
    analyzing: 'Analyzing...',
    stepProgress: 'Step {{current}} of {{total}}',
    marketAnalysis: {
      title: 'Market Analysis',
      description: 'Analyzing market size and current trends'
    },
    competitorAnalysis: {
      title: 'Competitor Analysis',
      description: 'Analyzing key competitors and strengths/weaknesses'
    },
    targetAudience: {
      title: 'Target Audience',
      description: 'Identifying target audience and characteristics'
    },
    feasibilityStudy: {
      title: 'Feasibility Study',
      description: 'Evaluating financial and technical feasibility'
    },
    revenueModel: {
      title: 'Revenue Model',
      description: 'Analyzing potential revenue sources'
    },
    recommendations: {
      title: 'Recommendations',
      description: 'Finalizing recommendations and next steps'
    },
    // Legacy keys for backward compatibility
    marketAnalysisDesc: 'Analyzing market size and current trends',
    competitorAnalysisDesc: 'Analyzing key competitors and strengths/weaknesses',
    targetAudienceDesc: 'Identifying target audience and characteristics',
    feasibilityStudyDesc: 'Evaluating financial and technical feasibility',
    revenueModelDesc: 'Analyzing potential revenue sources',
    recommendationsDesc: 'Finalizing recommendations and next steps'
  },
  
  // Interactive Analysis
  interactive: {
    title: 'Interactive Analysis',
    subtitle: 'Help us understand your project better by answering a few questions',
    next: 'Next',
    previous: 'Previous',
    skip: 'Skip',
    finish: 'Finish',
    step: 'Step',
    of: 'of',
    
    steps: {
      personal: 'Personal Information',
      business: 'Project Details',
      technical: 'Technical Requirements',
      goals: 'Goals & Timeline'
    },
    
    questions: {
      name: {
        label: 'What\'s your name?',
        placeholder: 'Enter your name'
      },
      targetAudience: {
        label: 'Who is your target audience?',
        placeholder: 'e.g., Young professionals, Small businesses, Students'
      },
      budget: {
        label: 'What\'s your estimated budget?',
        placeholder: 'e.g., $1,000 - $5,000, $10,000+, Limited budget'
      },
      location: {
        label: 'What\'s your target market location?',
        placeholder: 'e.g., Local, National, International'
      },
      timeline: {
        label: 'What\'s your expected timeline?',
        placeholder: 'e.g., 1-3 months, 6 months, 1 year'
      },
      experience: {
        label: 'What\'s your experience level?',
        placeholder: 'e.g., Beginner, Intermediate, Expert'
      },
      goals: {
        label: 'What are your main goals?',
        placeholder: 'e.g., Generate revenue, Build brand awareness, Solve a problem'
      }
    },
    
    buttons: {
      next: 'Next',
      previous: 'Previous',
      analyze: 'Analyze Project',
      analyzing: 'Analyzing...',
      back: 'Back to Idea Input'
    },
    
    validation: {
      required: 'This field is required',
      nameMin: 'Name must be at least 2 characters'
    }
  },
  
  // Analysis Results
  results: {
    backToHome: 'Back to Home',
    analysisReport: 'Analysis Report',
    summary: 'Summary',
    marketAnalysis: 'Market Analysis',
    technicalFeasibility: 'Technical Feasibility',
    financialProjection: 'Financial Projection',
    risks: 'Potential Risks',
    recommendations: 'Recommendations',
    overallScore: 'Overall Score',
    snapWebSuitable: 'SnapWeb Development',
    suitable: 'Suitable for web development',
    notSuitable: 'Not suitable for web development',
    buildWithSnapWeb: 'Build with SnapWeb',
    copy: 'Copy',
    copied: 'Copied!',
    downloadReport: 'Download Report',
    outOf10: 'out of 10',
    outOf: 'out of'
  },
  
  // Admin Dashboard
  admin: {
    title: 'Admin Dashboard',
    apiSettings: 'OpenRouter API Settings',
    howToGetKey: 'How to get OpenRouter API Key:',
    step1: 'Visit OpenRouter website:',
    step2: 'Create an account or sign in',
    step3: 'Go to "Keys" page in your dashboard',
    step4: 'Click "Create Key" to generate a new API key',
    step5: 'Copy the key and paste it below (starts with sk-or-)',
    tip: 'Tip: You can start with free models to test the service',
    apiKey: 'API Key',
    configured: '***CONFIGURED***',
    save: 'Save',
    test: 'Test',
    email: 'Email',
    password: 'Password',
    loginButton: 'Login',
    invalidCredentials: 'Invalid credentials'
  },
  
  // Admin Login
  adminLogin: {
    title: 'Admin Login',
    subtitle: 'Access the SnapWay admin panel',
    email: 'Email Address',
    password: 'Password',
    login: 'Login',
    loggingIn: 'Logging in...',
    emailRequired: 'Email is required',
    passwordRequired: 'Password is required',
    invalidCredentials: 'Invalid email or password',
    loginSuccess: 'Login successful!'
  },
  
  common: {
    yes: 'Yes',
    no: 'No',
    ok: 'OK',
    cancel: 'Cancel',
    confirm: 'Confirm',
    close: 'Close',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    remove: 'Remove',
    search: 'Search',
    filter: 'Filter',
    sort: 'Sort',
    export: 'Export',
    import: 'Import',
    refresh: 'Refresh',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
    submit: 'Submit',
    reset: 'Reset',
    clear: 'Clear',
    changeLanguage: 'Change Language',
    select: 'Select',
    selectAll: 'Select All',
    deselectAll: 'Deselect All'
  },
  
  // Analysis
  analysis: {
    duration: 'Analysis typically takes 2-3 minutes',
    analyzing: 'Analyzing Your Idea...',
    stepProgress: 'Step {{current}} of {{total}}',
    completed: 'Completed',
    inProgress: 'In Progress...',
    pending: 'Pending'
  },
  
  // Loading Messages
  loading: {
    analyzing: 'Analyzing your idea...',
    processing: 'Processing...',
    saving: 'Saving...',
    loading: 'Loading...'
  },
  
  // Error Messages
  error: {
    analysisError: 'Failed to analyze idea. Please try again.',
    analysisStepsError: 'An error occurred while displaying analysis steps',
    errorOccurred: 'Error Occurred',
    networkError: 'Network error. Please check your connection.',
    serverError: 'Server error. Please try again later.',
    validationError: 'Please check your input and try again.'
  },
  
  // Success Messages
  success: {
    analysisSaved: 'Analysis saved successfully!',
    settingsSaved: 'Settings saved successfully!',
    apiKeyConnected: 'API key connected successfully!',
    operationCompleted: 'Operation completed successfully!'
  },
  
  // Status Messages
  status: {
    analyzing: 'Analyzing...',
    completed: 'Completed',
    failed: 'Failed',
    pending: 'Pending',
    loading: 'Loading...',
    success: 'Success',
    error: 'Error',
    saved: 'Saved',
    deleted: 'Deleted',
    updated: 'Updated',
    analysisError: 'Failed to analyze idea. Please try again.',
    analysisStepsError: 'An error occurred while displaying analysis steps',
    errorOccurred: 'Error Occurred',
    apiKeyConnected: 'API key connected successfully!',
    inProgress: 'In Progress...',
    stepProgress: 'Step {{current}} of {{total}}'
  },
  
  notFound: {
    title: '404 - Page Not Found',
    subtitle: 'The page you are looking for does not exist.',
    description: 'It might have been moved, deleted, or you entered the wrong URL.',
    goBack: 'Go Back'
  }
};

export type TranslationKeys = typeof en;