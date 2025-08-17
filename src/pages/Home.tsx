import { useAppStore } from '@/store/useAppStore';
import IdeaInput from '@/components/IdeaInput';
import AnalysisResult from '@/components/AnalysisResult';
import LanguageToggle from '@/components/LanguageToggle';
import { Settings, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import useTranslation from '@/hooks/useTranslation';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Home() {
  const { showAnalysisResult, isAdmin } = useAppStore();
  const { t } = useTranslation();
  const { isRTL } = useLanguage();

  if (showAnalysisResult) {
    return <AnalysisResult />;
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 ${isRTL ? 'rtl' : 'ltr'}`}>
      {/* Top Language Toggle */}
      <div className="absolute top-4 right-4 z-20 sm:top-6 sm:right-6">
        <LanguageToggle variant="compact" className="sm:hidden" />
        <LanguageToggle variant="default" className="hidden sm:block" />
      </div>

      {/* Header */}
      <header className="relative z-10">
        <div className="container mx-auto px-4 py-4 sm:py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                SnapWay
              </div>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-4">
              {isAdmin && (
                <div className="flex items-center gap-1 sm:gap-2">
                  <Link
                    to="/admin/stats"
                    className="flex items-center gap-1 sm:gap-2 px-2 py-2 sm:px-3 sm:py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white min-h-[44px] touch-manipulation active:scale-95"
                    title={t('stats')}
                  >
                    <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="text-xs sm:text-sm font-medium hidden sm:inline">{t('stats')}</span>
                  </Link>
                  
                  <Link
                    to={isAdmin ? "/admin" : "/admin/login"}
                    className="flex items-center gap-1 sm:gap-2 px-2 py-2 sm:px-3 sm:py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white min-h-[44px] touch-manipulation active:scale-95"
                    title={t('admin')}
                  >
                    <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="text-xs sm:text-sm font-medium hidden sm:inline">{t('admin')}</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 sm:py-12">
        <div className="flex items-center justify-center min-h-[calc(100vh-160px)] sm:min-h-[calc(100vh-200px)]">
          <div className="w-full max-w-4xl">
            <IdeaInput />
          </div>
        </div>
      </main>

      {/* Background Decoration */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>
    </div>
  );
}