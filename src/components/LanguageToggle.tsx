import React from 'react';
import { Languages } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import useTranslation from '@/hooks/useTranslation';

interface LanguageToggleProps {
  className?: string;
  variant?: 'default' | 'compact' | 'minimal' | 'mobile';
}

const LanguageToggle: React.FC<LanguageToggleProps> = ({ 
  className = '', 
  variant = 'default' 
}) => {
  const { language, changeLanguage } = useLanguage();
  const { t } = useTranslation();

  const toggleLanguage = () => {
    changeLanguage(language === 'ar' ? 'en' : 'ar');
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'compact':
        return 'px-2 py-1 text-xs rounded-md bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300';
      case 'minimal':
        return 'px-2 py-1 text-sm rounded hover:bg-gray-100 text-gray-600 hover:text-gray-800';
      case 'mobile':
        return 'px-4 py-3 text-base rounded-lg bg-white/10 hover:bg-white/20 text-white min-h-[44px] min-w-[44px] touch-manipulation';
      default:
        return 'px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white sm:px-4 sm:py-3 min-h-[44px] touch-manipulation';
    }
  };

  const getIconSize = () => {
    if (variant === 'compact') return 'w-3 h-3';
    if (variant === 'mobile') return 'w-5 h-5';
    return 'w-4 h-4 sm:w-5 sm:h-5';
  };

  const getTextSize = () => {
    if (variant === 'compact') return 'text-xs';
    if (variant === 'mobile') return 'text-base';
    return 'text-sm sm:text-base';
  };

  return (
    <button
      onClick={toggleLanguage}
      className={`flex items-center justify-center gap-1.5 transition-all duration-200 ${getVariantStyles()} ${className} active:scale-95`}
      title={t('common.changeLanguage')}
      aria-label={t('common.changeLanguage')}
    >
      <Languages className={getIconSize()} />
      <span className={`font-medium ${getTextSize()}`}>
        {language === 'ar' ? 'EN' : 'عر'}
      </span>
    </button>
  );
};

export default LanguageToggle;