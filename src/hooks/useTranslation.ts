import { useLanguage } from '../contexts/LanguageContext';
import { translations, TranslationKeys, getNestedTranslation } from '../locales';

export const useTranslation = () => {
  const { language, isRTL, changeLanguage } = useLanguage();
  
  console.log('🔍 useTranslation hook called:', {
    language,
    isRTL,
    translationsAvailable: !!translations[language]
  });

  const t = (key: string, variables?: Record<string, any>): string => {
    const translation = translations[language];
    console.log('🔍 Translation Debug:', {
      key,
      language,
      translation: translation ? 'loaded' : 'not loaded',
      translationKeys: translation ? Object.keys(translation).slice(0, 5) : 'none'
    });
    
    let text = getNestedTranslation(translation, key) || key;
    
    console.log('📝 Translation Result:', {
      key,
      text,
      isTranslated: text !== key
    });
    
    // Replace variables in the format {{variable}}
    if (variables) {
      Object.keys(variables).forEach(variable => {
        const regex = new RegExp(`{{${variable}}}`, 'g');
        text = text.replace(regex, variables[variable]);
      });
    }
    
    return text;
  };

  const getCurrentTranslations = (): TranslationKeys => {
    return translations[language];
  };

  return {
    language,
    isRTL,
    changeLanguage,
    t,
    translations: getCurrentTranslations()
  };
};

export default useTranslation;