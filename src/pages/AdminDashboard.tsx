import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { settingsApi } from '../services/api';
import { toast } from 'sonner';
import LanguageToggle from '../components/LanguageToggle';
import {
  Settings,
  Key,
  Eye,
  EyeOff,
  Save,
  TestTube,
  LogOut,
  Filter,
  Search,
  Gift,
  DollarSign,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface Setting {
  id: string;
  key: string;
  value: string;
  description: string;
}

interface Model {
  id: string;
  name: string;
  provider: string;
  providerName: string;
  promptPrice: string;
  completionPrice: string;
  description?: string;
  isFree: boolean;
  type: string;
}

function AdminDashboard() {
  const navigate = useNavigate();
  const { language, isAdmin, setAdminAuth } = useAppStore();
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [saveResults, setSaveResults] = useState<Record<string, { success: boolean; message: string }>>({});
  const [loadingModels, setLoadingModels] = useState(false);
  const [models, setModels] = useState<Model[]>([]);
  const [filteredModels, setFilteredModels] = useState<Model[]>([]);
  const [tempValues, setTempValues] = useState<Record<string, string>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const t = {
    adminDashboard: language === 'ar' ? 'لوحة الإدارة' : 'Admin Dashboard',
    settings: language === 'ar' ? 'الإعدادات' : 'Settings',
    openRouterSettings: language === 'ar' ? 'إعدادات OpenRouter API' : 'OpenRouter API Settings',
    apiKey: language === 'ar' ? 'مفتاح API' : 'API Key',
    aiModel: language === 'ar' ? 'نموذج الذكاء الاصطناعي' : 'AI Model',
    save: language === 'ar' ? 'حفظ' : 'Save',
    saving: language === 'ar' ? 'جاري الحفظ...' : 'Saving...',
    test: language === 'ar' ? 'اختبار' : 'Test',
    testing: language === 'ar' ? 'جاري الاختبار...' : 'Testing...',
    logout: language === 'ar' ? 'تسجيل الخروج' : 'Logout',
    settingsSaved: language === 'ar' ? 'تم حفظ الإعدادات بنجاح' : 'Settings saved successfully',
    apiKeyValid: language === 'ar' ? 'مفتاح API صالح' : 'API key is valid',
    apiKeyInvalid: language === 'ar' ? 'مفتاح API غير صالح' : 'API key is invalid',
    snapWebIntegration: language === 'ar' ? 'تكامل SnapWeb' : 'SnapWeb Integration',
    integrationUrl: language === 'ar' ? 'رابط التكامل' : 'Integration URL',
    filters: language === 'ar' ? 'الفلاتر' : 'Filters',
    searchModels: language === 'ar' ? 'البحث في النماذج...' : 'Search models...',
    filterByProvider: language === 'ar' ? 'فلترة حسب المزود' : 'Filter by Provider',
    filterByType: language === 'ar' ? 'فلترة حسب النوع' : 'Filter by Type',
    allProviders: language === 'ar' ? 'جميع المزودين' : 'All Providers',
    allTypes: language === 'ar' ? 'جميع الأنواع' : 'All Types',
    freeModels: language === 'ar' ? 'النماذج المجانية' : 'Free Models',
    paidModels: language === 'ar' ? 'النماذج المدفوعة' : 'Paid Models',
    selectModel: language === 'ar' ? 'اختر نموذج...' : 'Select a model...',
    loadingModels: language === 'ar' ? 'جاري تحميل النماذج...' : 'Loading models...',
    noModelsFound: language === 'ar' ? 'لم يتم العثور على نماذج' : 'No models found',
    free: language === 'ar' ? 'مجاني' : 'Free',
    saveSuccess: language === 'ar' ? 'تم الحفظ بنجاح' : 'Saved successfully',
    saveError: language === 'ar' ? 'فشل في الحفظ' : 'Failed to save',
    modelsLoadError: language === 'ar' ? 'فشل في تحميل النماذج' : 'Failed to load models'
  };

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login');
      return;
    }
    loadSettings();
  }, [isAdmin, navigate]);

  useEffect(() => {
    if (tempValues['openrouter_api_key']) {
      loadModels();
    }
  }, [tempValues['openrouter_api_key']]);

  useEffect(() => {
    let filtered = models;

    if (searchTerm) {
      filtered = filtered.filter(model => 
        model.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        model.providerName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedProvider !== 'all') {
      filtered = filtered.filter(model => model.provider === selectedProvider);
    }

    if (selectedType !== 'all') {
      filtered = filtered.filter(model => model.type === selectedType);
    }

    setFilteredModels(filtered);
  }, [models, searchTerm, selectedProvider, selectedType]);

  const loadSettings = async () => {
    try {
      const response = await settingsApi.getAll();
      if (response.success) {
        setSettings(response.data);
        
        const temp: Record<string, string> = {};
        response.data.forEach((setting: Setting) => {
          // Preserve actual values for configured settings
          if (setting.key === 'openrouter_api_key' && setting.value === '***CONFIGURED***') {
            // Keep the current temp value if it exists, don't overwrite with placeholder
            if (!tempValues[setting.key]) {
              temp[setting.key] = '';
            } else {
              temp[setting.key] = tempValues[setting.key];
            }
          } else {
            temp[setting.key] = setting.value;
          }
        });
        setTempValues(temp);
        
        const apiKeySetting = response.data.find(s => s.key === 'openrouter_api_key');
        if (apiKeySetting?.value && apiKeySetting.value !== '***CONFIGURED***') {
          loadModels();
        }
      } else {
        toast.error('Failed to load settings');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadModels = async () => {
    setLoadingModels(true);
    try {
      const response = await settingsApi.getModels();
      if (response.success) {
        setModels(response.data);
        setFilteredModels(response.data);
        
        setSaveResults(prev => ({
          ...prev,
          ai_model: { success: true, message: t.saveSuccess }
        }));
        
        setTimeout(() => {
          setSaveResults(prev => ({
            ...prev,
            ai_model: { success: true, message: '' }
          }));
        }, 3000);
      } else {
        console.error('Failed to load models:', response.error);
        
        setSaveResults(prev => ({
          ...prev,
          ai_model: { success: false, message: t.modelsLoadError }
        }));
        
        setTimeout(() => {
          setSaveResults(prev => ({
            ...prev,
            ai_model: { success: false, message: '' }
          }));
        }, 3000);
      }
    } finally {
      setLoadingModels(false);
    }
  };

  const getUniqueProviders = () => {
    const providers = [...new Set(models.map(model => model.provider))];
    return providers.sort();
  };

  const formatPrice = (price: string) => {
    const numPrice = parseFloat(price);
    if (numPrice === 0) return 'Free';
    if (numPrice < 0.001) return `$${(numPrice * 1000000).toFixed(2)}/1M`;
    if (numPrice < 1) return `$${(numPrice * 1000).toFixed(2)}/1K`;
    return `$${numPrice.toFixed(3)}`;
  };

  const handleSave = async (key: string) => {
    setSaving(key);
    
    try {
      setSaveResults(prev => ({
        ...prev,
        [key]: { success: false, message: '' }
      }));
      
      const response = await settingsApi.update(key, tempValues[key]);
      if (response.success) {
        toast.success(t.settingsSaved);
        
        setSaveResults(prev => ({
          ...prev,
          [key]: { success: true, message: t.saveSuccess }
        }));
        
        setTimeout(() => {
          setSaveResults(prev => ({
            ...prev,
            [key]: { success: true, message: '' }
          }));
        }, 3000);
        
        if (key === 'openrouter_api_key') {
          loadModels();
          // Show success message and navigate to analysis page
          toast.success(language === 'ar' ? 'تم حفظ مفتاح API بنجاح! سيتم التحويل لصفحة التحليل...' : 'API key saved successfully! Redirecting to analysis page...');
          setTimeout(() => {
            navigate('/');
          }, 2000);
        }
        
        await loadSettings();
      } else {
        setSaveResults(prev => ({
          ...prev,
          [key]: { success: false, message: response.error || t.saveError }
        }));
        
        setTimeout(() => {
          setSaveResults(prev => ({
            ...prev,
            [key]: { success: false, message: '' }
          }));
        }, 3000);
        
        toast.error(response.error || 'Failed to save setting');
      }
    } catch (error: any) {
      setSaveResults(prev => ({
        ...prev,
        [key]: { success: false, message: error.response?.data?.error || t.saveError }
      }));
      
      setTimeout(() => {
        setSaveResults(prev => ({
          ...prev,
          [key]: { success: false, message: '' }
        }));
      }, 3000);
      
      toast.error(error.response?.data?.error || 'Failed to save setting');
    } finally {
      setSaving(null);
    }
  };

  const handleTestApiKey = async () => {
    const apiKey = tempValues['openrouter_api_key'];
    if (!apiKey) {
      toast.error('Please enter an API key first');
      return;
    }

    setTesting(true);
    try {
      const response = await settingsApi.testOpenRouter(apiKey);
      if (response.success) {
        toast.success(t.apiKeyValid);
        
        await loadModels();
      } else {
        toast.error(response.error || t.apiKeyInvalid);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || t.apiKeyInvalid);
    } finally {
      setTesting(false);
    }
  };

  const handleLogout = () => {
    setAdminAuth(null);
    navigate('/');
  };

  const handleInputChange = (key: string, value: string) => {
    setTempValues(prev => ({ ...prev, [key]: value }));
  };

  const getSetting = (key: string) => {
    return settings.find(s => s.key === key);
  };

  const hasChanges = (key: string) => {
    const setting = getSetting(key);
    return setting ? setting.value !== (tempValues[key] || '') : !!tempValues[key];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Top Language Toggle */}
      <div className="absolute top-4 right-4 z-20">
        <LanguageToggle variant="compact" />
      </div>

      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Settings className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h1 className="text-xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              {t.adminDashboard}
            </h1>
          </div>
          
          <button
            onClick={handleLogout}
            className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm sm:text-base touch-manipulation active:scale-95"
          >
            <LogOut className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">{t.logout}</span>
            <span className="sm:hidden">{language === 'ar' ? 'خروج' : 'Out'}</span>
          </button>
        </div>

        <div className="space-y-4 sm:space-y-6">
          {/* OpenRouter API Settings */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="p-1.5 sm:p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <Key className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 dark:text-green-400" />
              </div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">
                {t.openRouterSettings}
              </h2>
            </div>

            {/* Instructions */}
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <h3 className="text-sm sm:text-base font-semibold text-blue-800 dark:text-blue-200 mb-2">
                {language === 'ar' ? 'كيفية الحصول على مفتاح OpenRouter API:' : 'How to get OpenRouter API Key:'}
              </h3>
              <ol className="text-xs sm:text-sm text-blue-700 dark:text-blue-300 space-y-1 list-decimal list-inside">
                <li>
                  {language === 'ar' 
                    ? 'انتقل إلى موقع OpenRouter:' 
                    : 'Visit OpenRouter website:'}
                  {' '}
                  <a 
                    href="https://openrouter.ai" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="underline hover:text-blue-600 dark:hover:text-blue-200"
                  >
                    https://openrouter.ai
                  </a>
                </li>
                <li>
                  {language === 'ar' 
                    ? 'قم بإنشاء حساب جديد أو تسجيل الدخول'
                    : 'Create an account or sign in'}
                </li>
                <li>
                  {language === 'ar' 
                    ? 'انتقل إلى صفحة "Keys" في لوحة التحكم'
                    : 'Go to "Keys" page in your dashboard'}
                </li>
                <li>
                  {language === 'ar' 
                    ? 'انقر على "Create Key" لإنشاء مفتاح API جديد'
                    : 'Click "Create Key" to generate a new API key'}
                </li>
                <li>
                  {language === 'ar' 
                    ? 'انسخ المفتاح والصقه في الحقل أدناه (يبدأ بـ sk-or-)'
                    : 'Copy the key and paste it below (starts with sk-or-)'}
                </li>
              </ol>
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                {language === 'ar' 
                  ? '💡 نصيحة: يمكنك البدء بالنماذج المجانية لاختبار الخدمة'
                  : '💡 Tip: You can start with free models to test the service'}
              </p>
            </div>

            <div className="space-y-4 sm:space-y-6">
              {/* API Key */}
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t.apiKey}
                </label>
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                  <div className="flex-1 relative">
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      value={tempValues['openrouter_api_key'] || ''}
                      onChange={(e) => handleInputChange('openrouter_api_key', e.target.value)}
                      className="w-full py-2.5 sm:py-3 px-3 sm:px-4 pr-10 sm:pr-12 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm sm:text-base touch-manipulation"
                      placeholder="sk-or-..."
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 touch-manipulation active:scale-95"
                    >
                      {showApiKey ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
                    </button>
                  </div>
                  
                  <div className="flex gap-2 sm:gap-3">
                    <button
                      onClick={() => handleSave('openrouter_api_key')}
                      disabled={saving === 'openrouter_api_key' || !hasChanges('openrouter_api_key')}
                      className="flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors disabled:cursor-not-allowed text-sm sm:text-base touch-manipulation active:scale-95 min-h-[40px] sm:min-h-[44px] flex-1 sm:flex-none"
                    >
                      {saving === 'openrouter_api_key' ? (
                        <>
                          <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-b-2 border-white"></div>
                          <span className="hidden sm:inline">{t.saving}</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span className="hidden sm:inline">{t.save}</span>
                          <span className="sm:hidden">{language === 'ar' ? 'حفظ' : 'Save'}</span>
                        </>
                      )}
                    </button>
                    
                    <button
                      onClick={handleTestApiKey}
                      disabled={testing || !tempValues['openrouter_api_key']}
                      className="flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg transition-colors disabled:cursor-not-allowed text-sm sm:text-base touch-manipulation active:scale-95 min-h-[40px] sm:min-h-[44px] flex-1 sm:flex-none"
                    >
                      {testing ? (
                        <>
                          <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-b-2 border-white"></div>
                          <span className="hidden sm:inline">{t.testing}</span>
                        </>
                      ) : (
                        <>
                          <TestTube className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span className="hidden sm:inline">{t.test}</span>
                          <span className="sm:hidden">{language === 'ar' ? 'اختبار' : 'Test'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                
                {/* Save Result Message */}
                {saveResults['openrouter_api_key'] && (
                  <div className={`mt-2 p-2 sm:p-3 rounded-lg flex items-center gap-2 ${
                    saveResults['openrouter_api_key'].success 
                      ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                      : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300'
                  }`}>
                    {saveResults['openrouter_api_key'].success ? (
                      <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                    ) : (
                      <XCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                    )}
                    <span className="text-xs sm:text-sm">{saveResults['openrouter_api_key'].message}</span>
                  </div>
                )}
              </div>

              {/* AI Model */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                    {t.aiModel}
                  </label>
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 text-xs sm:text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors touch-manipulation active:scale-95"
                  >
                    <Filter className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span>{t.filters}</span>
                  </button>
                </div>

                {/* Filters */}
                {showFilters && (
                  <div className="mb-3 sm:mb-4 p-3 sm:p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg space-y-3">
                    {/* Search */}
                    <div className="relative">
                      <Search className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder={t.searchModels}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-xs sm:text-sm touch-manipulation"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Provider Filter */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                          {t.filterByProvider}
                        </label>
                        <select
                          value={selectedProvider}
                          onChange={(e) => setSelectedProvider(e.target.value)}
                          className="w-full py-2 px-2 sm:px-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-xs sm:text-sm touch-manipulation"
                        >
                          <option value="all">{t.allProviders}</option>
                          {getUniqueProviders().map((provider) => (
                            <option key={provider} value={provider}>
                              {models.find(m => m.provider === provider)?.providerName || provider}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Type Filter */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                          {t.filterByType}
                        </label>
                        <select
                          value={selectedType}
                          onChange={(e) => setSelectedType(e.target.value)}
                          className="w-full py-2 px-2 sm:px-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-xs sm:text-sm touch-manipulation"
                        >
                          <option value="all">{t.allTypes}</option>
                          <option value="free">{t.freeModels}</option>
                          <option value="paid">{t.paidModels}</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                  <select
                    value={tempValues['ai_model'] || ''}
                    onChange={(e) => handleInputChange('ai_model', e.target.value)}
                    className="flex-1 py-2.5 sm:py-3 px-3 sm:px-4 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm sm:text-base touch-manipulation"
                  >
                    <option value="">
                      {loadingModels ? t.loadingModels : 
                       filteredModels.length > 0 ? t.selectModel : t.noModelsFound}
                    </option>
                    {filteredModels.map((model) => (
                      <option key={model.id} value={model.id}>
                        {model.providerName} - {model.name} 
                        {model.isFree ? ` (${t.free})` : ` ($${model.promptPrice})`}
                      </option>
                    ))}
                  </select>
                  
                  <button
                    onClick={() => handleSave('ai_model')}
                    disabled={saving === 'ai_model' || !hasChanges('ai_model') || loadingModels}
                    className="flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors disabled:cursor-not-allowed text-sm sm:text-base touch-manipulation active:scale-95 min-h-[40px] sm:min-h-[44px]"
                  >
                    {saving === 'ai_model' ? (
                      <>
                        <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-b-2 border-white"></div>
                        <span className="hidden sm:inline">{t.saving}</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span className="hidden sm:inline">{t.save}</span>
                        <span className="sm:hidden">{language === 'ar' ? 'حفظ' : 'Save'}</span>
                      </>
                    )}
                  </button>
                </div>
                
                {/* Save Result Message */}
                {saveResults['ai_model'] && (
                  <div className={`mt-2 p-2 sm:p-3 rounded-lg flex items-center gap-2 ${
                    saveResults['ai_model'].success 
                      ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                      : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300'
                  }`}>
                    {saveResults['ai_model'].success ? (
                      <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                    ) : (
                      <XCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                    )}
                    <span className="text-xs sm:text-sm">{saveResults['ai_model'].message}</span>
                  </div>
                )}

                {/* Model Details */}
                {tempValues['ai_model'] && (
                  <div className="mt-2 sm:mt-3 p-2 sm:p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    {(() => {
                      const selectedModel = models.find(m => m.id === tempValues['ai_model']);
                      if (!selectedModel) return null;
                      
                      return (
                        <div className="space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                            <span className="text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-300">
                              {selectedModel.providerName} - {selectedModel.name}
                            </span>
                            {selectedModel.isFree ? (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs rounded-full w-fit">
                                <Gift className="w-3 h-3" />
                                {t.free}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 text-xs rounded-full w-fit">
                                <DollarSign className="w-3 h-3" />
                                {formatPrice(selectedModel.promptPrice)}
                              </span>
                            )}
                          </div>
                          {selectedModel.description && (
                            <p className="text-xs text-blue-600 dark:text-blue-400">
                              {selectedModel.description}
                            </p>
                          )}
                        </div>
                      );                    })()}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SnapWeb Integration */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="p-1.5 sm:p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <Settings className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">
                {t.snapWebIntegration}
              </h2>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t.integrationUrl}
              </label>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <input
                  type="url"
                  value={tempValues['snapweb_integration_url'] || ''}
                  onChange={(e) => handleInputChange('snapweb_integration_url', e.target.value)}
                  className="flex-1 py-2.5 sm:py-3 px-3 sm:px-4 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm sm:text-base touch-manipulation"
                  placeholder="https://snapweb.app/build"
                />
                
                <button
                  onClick={() => handleSave('snapweb_integration_url')}
                  disabled={saving === 'snapweb_integration_url' || !hasChanges('snapweb_integration_url')}
                  className="flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors disabled:cursor-not-allowed text-sm sm:text-base touch-manipulation active:scale-95 min-h-[40px] sm:min-h-[44px]"
                >
                  {saving === 'snapweb_integration_url' ? (
                    <>
                      <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-b-2 border-white"></div>
                      <span className="hidden sm:inline">{t.saving}</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span className="hidden sm:inline">{t.save}</span>
                      <span className="sm:hidden">{language === 'ar' ? 'حفظ' : 'Save'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;