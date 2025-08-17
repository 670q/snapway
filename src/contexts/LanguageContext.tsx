import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language, getSavedLanguage, saveLanguage } from '../locales';

interface LanguageContextType {
  language: Language;
  isRTL: boolean;
  changeLanguage: (language: Language) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(getSavedLanguage());
  const [isRTL, setIsRTL] = useState(language === 'ar');
  
  console.log('🌐 LanguageProvider initialized:', {
    language,
    isRTL,
    savedLanguage: getSavedLanguage()
  });

  useEffect(() => {
    setIsRTL(language === 'ar');
    saveLanguage(language);
    
    // Update document direction and language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    
    // Update body class for styling
    document.body.className = document.body.className.replace(/\b(rtl|ltr)\b/g, '');
    document.body.classList.add(language === 'ar' ? 'rtl' : 'ltr');
  }, [language]);

  const changeLanguage = (newLanguage: Language) => {
    console.log('🔄 Language changing:', {
      from: language,
      to: newLanguage
    });
    setLanguage(newLanguage);
  };

  const value = {
    language,
    isRTL,
    changeLanguage
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export default LanguageProvider;