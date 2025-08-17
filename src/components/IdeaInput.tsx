import { useState, useEffect } from 'react';
import { Send, Lightbulb, Loader2, MessageCircle, Zap } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { analysisApi, settingsApi } from '@/services/api';
import { toast } from 'sonner';
import InteractiveAnalysis from './InteractiveAnalysis';
import AnalysisSteps, { analysisSteps } from './AnalysisSteps';
import useTranslation from '@/hooks/useTranslation';
import { useLanguage } from '@/contexts/LanguageContext';

interface IdeaInputProps {
  onAnalysisComplete?: () => void;
}

export default function IdeaInput({ onAnalysisComplete }: IdeaInputProps) {
  const { isAnalyzing, setIsAnalyzing, setCurrentAnalysis, setShowAnalysisResult } = useAppStore();
  const { t, language } = useTranslation();
  const { isRTL } = useLanguage();
  const [idea, setIdea] = useState('');
  const [analysisMode, setAnalysisMode] = useState<'quick' | 'interactive'>('quick');
  const [showInteractive, setShowInteractive] = useState(false);
  const [showAnalysisSteps, setShowAnalysisSteps] = useState(false);
  const [currentAnalysisStep, setCurrentAnalysisStep] = useState(0);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);
  const [checkingApiKey, setCheckingApiKey] = useState(true);



  // Check API key status on component mount
  useEffect(() => {
    const checkApiKeyStatus = async (showNotification = false) => {
      try {
        console.log('🔍 Checking API key status...');
        const response = await settingsApi.checkApiKeyStatus();
        console.log('📡 API Key Status Response:', response);
        
        if (response.success && response.data) {
          const hasValidApiKey = response.data.hasApiKey || response.data.configured;
          const previousState = hasApiKey;
          setHasApiKey(hasValidApiKey);
          
          console.log('✅ API Key Status Updated:', {
            hasApiKey: hasValidApiKey,
            configured: response.data.configured,
            previousState,
            checkingApiKey: false
          });
          
          // Show notification when API key status changes from false to true
          if (showNotification && previousState === false && hasValidApiKey === true) {
            toast.success(t('status.apiKeyConnected'));
          }
        } else {
          setHasApiKey(false);
          console.log('❌ API Key Status: false (no valid response)');
        }
      } catch (error) {
        console.error('💥 Failed to check API key status:', error);
        setHasApiKey(false);
      } finally {
        setCheckingApiKey(false);
        console.log('🏁 API key check completed');
      }
    };

    checkApiKeyStatus();
    
    // Re-check API key status every 10 seconds to catch updates from admin panel
    const interval = setInterval(() => checkApiKeyStatus(true), 10000);
    
    return () => clearInterval(interval);
  }, [hasApiKey, language]);

  const simulateAnalysisSteps = async (): Promise<void> => {
    return new Promise((resolve) => {
      let stepIndex = 0;
      
      const nextStep = () => {
        if (stepIndex < analysisSteps.length) {
          setCurrentAnalysisStep(stepIndex);
          
          setTimeout(() => {
            stepIndex++;
            if (stepIndex < analysisSteps.length) {
              nextStep();
            } else {
              // All steps completed
              setTimeout(() => {
                resolve();
              }, 1000);
            }
          }, analysisSteps[stepIndex].duration);
        }
      };
      
      nextStep();
    });
  };

  const handleQuickAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsAnalyzing(true);
    setShowAnalysisSteps(true);
    setCurrentAnalysisStep(0);
    setAnalysisError(null);
    
    try {
      // Start the visual steps simulation
      const stepsPromise = simulateAnalysisSteps();
      
      // Start the actual analysis
      const analysisPromise = analysisApi.analyze({
        idea: idea.trim(),
        language
      });
      
      // Wait for both to complete
      const [, response] = await Promise.all([stepsPromise, analysisPromise]);

      if (response.success && response.data) {
        // Hide steps modal
        setShowAnalysisSteps(false);
        
        setCurrentAnalysis({
          ...response.data,
          language
        });
        setShowAnalysisResult(true);
        onAnalysisComplete?.();
      } else {
        setShowAnalysisSteps(false);
        const errorMessage = response.error || t('status.analysisError');
        setAnalysisError(errorMessage);
        toast.error(errorMessage);
      }
    } catch (error: any) {
      console.error('Analysis error:', error);
      setShowAnalysisSteps(false);
      const errorMessage = error.response?.data?.error || t('status.analysisError');
      setAnalysisError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleInteractiveAnalysis = () => {
    if (idea.trim().length === 0) {
      toast.error(t('main.minLength'));
      return;
    }
    setShowInteractive(true);
  };

  const handleBackFromInteractive = () => {
    setShowInteractive(false);
  };

  if (showInteractive) {
    return (
      <InteractiveAnalysis
        initialIdea={idea}
        onAnalysisComplete={onAnalysisComplete}
        onBack={handleBackFromInteractive}
      />
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="text-center mb-6 sm:mb-8">
        <div className="flex items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4">
          <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
            <Lightbulb className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {t('main.title')}
          </h1>
        </div>
        <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 px-4">
          {t('main.subtitle')}
        </p>
      </div>

      {/* Analysis Mode Selection */}
      <div className="mb-6 sm:mb-8">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4 text-center px-4">
          {t('main.analysisMode')}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setAnalysisMode('quick')}
            className={`p-4 sm:p-6 rounded-xl border-2 transition-all duration-200 text-left touch-manipulation active:scale-95 min-h-[80px] sm:min-h-auto ${
              analysisMode === 'quick'
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
            }`}
          >
            <div className="flex items-center gap-2 sm:gap-3 mb-2">
              <Zap className={`w-5 h-5 sm:w-6 sm:h-6 ${
                analysisMode === 'quick' ? 'text-blue-600' : 'text-gray-500'
              }`} />
              <h4 className={`text-sm sm:text-base font-semibold ${
                analysisMode === 'quick' ? 'text-blue-900 dark:text-blue-100' : 'text-gray-900 dark:text-white'
              }`}>
                {t('main.quickMode')}
              </h4>
            </div>
            <p className={`text-xs sm:text-sm ${
              analysisMode === 'quick' ? 'text-blue-700 dark:text-blue-200' : 'text-gray-600 dark:text-gray-400'
            }`}>
              {t('main.quickModeDesc')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setAnalysisMode('interactive')}
            className={`p-4 sm:p-6 rounded-xl border-2 transition-all duration-200 text-left touch-manipulation active:scale-95 min-h-[80px] sm:min-h-auto ${
              analysisMode === 'interactive'
                ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
            }`}
          >
            <div className="flex items-center gap-2 sm:gap-3 mb-2">
              <MessageCircle className={`w-5 h-5 sm:w-6 sm:h-6 ${
                analysisMode === 'interactive' ? 'text-purple-600' : 'text-gray-500'
              }`} />
              <h4 className={`text-sm sm:text-base font-semibold ${
                analysisMode === 'interactive' ? 'text-purple-900 dark:text-purple-100' : 'text-gray-900 dark:text-white'
              }`}>
                {t('main.interactiveMode')}
              </h4>
            </div>
            <p className={`text-xs sm:text-sm ${
              analysisMode === 'interactive' ? 'text-purple-700 dark:text-purple-200' : 'text-gray-600 dark:text-gray-400'
            }`}>
              {t('main.interactiveModeDesc')}
            </p>
          </button>
        </div>
      </div>

      <form onSubmit={handleQuickAnalysis} className="space-y-4 sm:space-y-6">
        <div className="relative">
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder={t('main.placeholder')}
            className={`w-full h-32 sm:h-40 p-4 sm:p-6 border-2 border-gray-200 dark:border-gray-700 rounded-xl 
              focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none 
              bg-white dark:bg-gray-800 text-gray-900 dark:text-white 
              placeholder-gray-500 dark:placeholder-gray-400 resize-none 
              transition-all duration-200 text-sm sm:text-base ${isRTL ? 'text-right' : 'text-left'}`}
            disabled={isAnalyzing}
            dir={isRTL ? 'rtl' : 'ltr'}
          />
          <div className="absolute bottom-3 sm:bottom-4 right-3 sm:right-4 text-xs sm:text-sm text-gray-400">
            {idea.length}/2000
          </div>
        </div>



        <div className="flex justify-center gap-3 sm:gap-4 px-4">
          {analysisMode === 'quick' ? (
            <button
              type="submit"
              disabled={isAnalyzing}
              className="flex items-center gap-2 sm:gap-3 px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-blue-600 to-purple-600 
                hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 
                text-white font-semibold rounded-xl transition-all duration-200 
                disabled:cursor-not-allowed transform hover:scale-105 disabled:hover:scale-100 
                min-h-[48px] touch-manipulation active:scale-95 text-sm sm:text-base w-full sm:w-auto max-w-xs"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                  <span>{t('main.analyzing')}</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>{t('main.analyze')}</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleInteractiveAnalysis}
              disabled={isAnalyzing}
              className="flex items-center gap-2 sm:gap-3 px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-purple-600 to-pink-600 
                hover:from-purple-700 hover:to-pink-700 disabled:from-gray-400 disabled:to-gray-500 
                text-white font-semibold rounded-xl transition-all duration-200 
                disabled:cursor-not-allowed transform hover:scale-105 disabled:hover:scale-100 
                min-h-[48px] touch-manipulation active:scale-95 text-sm sm:text-base w-full sm:w-auto max-w-xs"
            >
              <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>{t('main.interactiveAnalysis')}</span>
            </button>
          )}
        </div>
      </form>
      
      {/* Analysis Steps Modal */}
      <AnalysisSteps 
        isVisible={showAnalysisSteps}
        currentStep={currentAnalysisStep}
        onComplete={() => setShowAnalysisSteps(false)}
      />
      
      {/* Error Display */}
      {analysisError && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 max-w-sm sm:max-w-md w-full mx-4">
            <div className="text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {t('status.errorOccurred')}
              </h3>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-4">
                {analysisError}
              </p>
              <button
                onClick={() => setAnalysisError(null)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors min-h-[44px] touch-manipulation active:scale-95 text-sm sm:text-base"
              >
                {t('common.ok')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}