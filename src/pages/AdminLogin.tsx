import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { authApi } from '@/services/api';
import { toast } from 'sonner';
import { useTranslation } from '@/hooks/useTranslation';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageToggle from '@/components/LanguageToggle';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { setAdminAuth } = useAppStore();
  const { t } = useTranslation();
  const { language, isRTL } = useLanguage();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('🔐 بدء عملية تسجيل الدخول...');
    console.log('📧 الإيميل المدخل:', formData.email);
    console.log('🔑 كلمة المرور المدخلة:', formData.password ? '***مخفية***' : 'فارغة');
    
    if (!formData.email.trim()) {
      console.log('❌ خطأ: الإيميل فارغ');
      toast.error(t('admin.emailRequired'));
      return;
    }
    
    if (!formData.password.trim()) {
      console.log('❌ خطأ: كلمة المرور فارغة');
      toast.error(t('admin.passwordRequired'));
      return;
    }

    setIsLoading(true);
    console.log('⏳ جاري إرسال طلب تسجيل الدخول...');
    
    try {
      console.log('🌐 إرسال طلب إلى API...');
      const response = await authApi.login(formData.email, formData.password);
      
      console.log('📨 استجابة الخادم:', response);
      console.log('✅ نجح الطلب:', response.success);
      console.log('📊 البيانات المستلمة:', response.data);
      console.log('❌ رسالة الخطأ:', response.error);
      
      if (response.success && response.data) {
        console.log('🎉 تسجيل الدخول نجح!');
        console.log('🔑 الرمز المميز:', response.data.token ? 'موجود' : 'غير موجود');
        setAdminAuth(response.data.token);
        toast.success(t('admin.loginSuccess'));
        navigate('/admin');
      } else {
        console.log('❌ فشل تسجيل الدخول:', response.error || 'خطأ غير معروف');
        toast.error(response.error || t('admin.invalidCredentials'));
      }
    } catch (error: any) {
      console.error('💥 خطأ في الشبكة أو الخادم:', error);
      console.error('📊 تفاصيل الخطأ:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          baseURL: error.config?.baseURL
        }
      });
      
      let errorMessage = t('admin.invalidCredentials');
      
      // تحسين رسائل الخطأ بناءً على نوع المشكلة
      if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
        errorMessage = language === 'ar' 
          ? 'خطأ في الاتصال بالخادم. تأكد من اتصالك بالإنترنت.'
          : 'Network connection error. Please check your internet connection.';
      } else if (error.response?.status === 500) {
        errorMessage = language === 'ar'
          ? 'خطأ في الخادم. يرجى المحاولة مرة أخرى لاحقاً.'
          : 'Server error. Please try again later.';
      } else if (error.response?.status === 401) {
        errorMessage = language === 'ar'
          ? 'الإيميل أو كلمة المرور غير صحيحة. تأكد من البيانات المدخلة.'
          : 'Invalid email or password. Please check your credentials.';
      } else if (error.response?.status === 400) {
        errorMessage = error.response?.data?.error || (language === 'ar'
          ? 'بيانات غير صحيحة. يرجى التحقق من الإيميل وكلمة المرور.'
          : 'Invalid data. Please check your email and password.');
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }
      
      console.log('📝 رسالة الخطأ النهائية:', errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
      console.log('🏁 انتهت عملية تسجيل الدخول');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-3 sm:p-4 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Top Language Toggle */}
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20">
        <LanguageToggle variant="mobile" className="sm:hidden" />
        <LanguageToggle variant="compact" className="hidden sm:block" />
      </div>

      <div className="w-full max-w-md px-2 sm:px-0">
        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 mb-4 sm:mb-6 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors touch-manipulation active:scale-95 p-2 -m-2 rounded-lg"
        >
          <ArrowLeft className={`w-5 h-5 sm:w-5 sm:h-5 ${isRTL ? 'rotate-180' : ''}`} />
          <span className="text-sm sm:text-base">{t('common.backToHome')}</span>
        </button>

        {/* Login Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-4 sm:p-6 md:p-8 border border-gray-200 dark:border-gray-700">
          {/* Header */}
          <div className="text-center mb-6 sm:mb-8">
            <div className="flex items-center justify-center mb-3 sm:mb-4">
              <div className="p-2.5 sm:p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                <Lock className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              </div>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {t('admin.title')}
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
              {t('admin.subtitle')}
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                {t('admin.email')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-lg 
                    focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none 
                    bg-white dark:bg-gray-700 text-gray-900 dark:text-white 
                    placeholder-gray-500 dark:placeholder-gray-400 transition-colors 
                    text-sm sm:text-base touch-manipulation 
                    ${language === 'ar' ? 'text-right' : 'text-left'}`}
                  placeholder={t('admin.email')}
                  disabled={isLoading}
                  dir={isRTL ? 'rtl' : 'ltr'}
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                {t('admin.password')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`w-full pl-9 sm:pl-10 pr-10 sm:pr-12 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-lg 
                    focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none 
                    bg-white dark:bg-gray-700 text-gray-900 dark:text-white 
                    placeholder-gray-500 dark:placeholder-gray-400 transition-colors 
                    text-sm sm:text-base touch-manipulation 
                    ${language === 'ar' ? 'text-right' : 'text-left'}`}
                  placeholder={t('admin.password')}
                  disabled={isLoading}
                  dir={isRTL ? 'rtl' : 'ltr'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-2 sm:pr-3 flex items-center touch-manipulation active:scale-95 p-1 rounded"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <Eye className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 sm:py-3 px-4 bg-gradient-to-r from-blue-600 to-purple-600 
                hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 
                text-white font-semibold rounded-lg transition-all duration-200 
                disabled:cursor-not-allowed transform hover:scale-105 disabled:hover:scale-100 
                text-sm sm:text-base touch-manipulation active:scale-95 
                min-h-[44px] flex items-center justify-center"
            >
              {isLoading ? t('admin.loggingIn') : t('admin.login')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}