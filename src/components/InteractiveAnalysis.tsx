import { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, User, Building, Code, Target, Loader2, CheckCircle, DollarSign, Calendar, ChevronLeft, ChevronRight, Send } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { analysisApi } from '@/services/api';
import { toast } from 'sonner';
import AnalysisSteps, { analysisSteps } from './AnalysisSteps';
import { useTranslation } from '@/hooks/useTranslation';
import { useLanguage } from '@/contexts/LanguageContext';

interface UserInfo {
  name: string;
  targetAudience: string;
  budget: string;
  location: string;
  timeline: string;
  experience: string;
  goals: string;
}

interface InteractiveAnalysisProps {
  initialIdea: string;
  onAnalysisComplete?: () => void;
  onBack?: () => void;
}

export default function InteractiveAnalysis({ initialIdea, onAnalysisComplete, onBack }: InteractiveAnalysisProps) {
  const { isAnalyzing, setIsAnalyzing, setCurrentAnalysis, setShowAnalysisResult } = useAppStore();
  const { t } = useTranslation();
  const { language, isRTL } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);
  const [showAnalysisSteps, setShowAnalysisSteps] = useState(false);
  const [currentAnalysisStep, setCurrentAnalysisStep] = useState(0);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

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
  const [userInfo, setUserInfo] = useState<UserInfo>({
    name: '',
    targetAudience: '',
    budget: '',
    location: '',
    timeline: '',
    experience: '',
    goals: ''
  });



  const steps = [
    {
      title: t('interactive.steps.personal'),
      icon: User,
      fields: ['name']
    },
    {
      title: t('interactive.steps.business'),
      icon: Target,
      fields: ['targetAudience', 'location']
    },
    {
      title: t('interactive.steps.technical'),
      icon: DollarSign,
      fields: ['budget', 'experience']
    },
    {
      title: t('interactive.steps.goals'),
      icon: Calendar,
      fields: ['timeline', 'goals']
    }
  ];

  const validateStep = (stepIndex: number): boolean => {
    const step = steps[stepIndex];
    return step.fields.every(field => {
      const value = userInfo[field as keyof UserInfo];
      if (field === 'name') {
        return value.length >= 2;
      }
      return value.trim().length > 0;
    });
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
    } else {
      toast.error(t('interactive.validation.required'));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const handleInputChange = (field: keyof UserInfo, value: string) => {
    setUserInfo(prev => ({ ...prev, [field]: value }));
  };

  const handleAnalyze = async () => {
    if (!validateStep(currentStep)) {
      toast.error(t('interactive.validation.required'));
      return;
    }

    setIsAnalyzing(true);
    setShowAnalysisSteps(true);
    setCurrentAnalysisStep(0);
    setAnalysisError(null);
    
    try {
      // Create enhanced prompt with user information
      const enhancedIdea = `${initialIdea}

Additional Information:
- Name: ${userInfo.name}
- Target Audience: ${userInfo.targetAudience}
- Budget: ${userInfo.budget}
- Location: ${userInfo.location}
- Timeline: ${userInfo.timeline}
- Experience Level: ${userInfo.experience}
- Goals: ${userInfo.goals}`;

      // Start the visual steps simulation
      const stepsPromise = simulateAnalysisSteps();
      
      // Start the actual analysis
      const analysisPromise = analysisApi.analyze({
        idea: enhancedIdea,
        language,
        userInfo
      });
      
      // Wait for both to complete
      const [, response] = await Promise.all([stepsPromise, analysisPromise]);

      if (response.success && response.data) {
        // Hide steps modal
        setShowAnalysisSteps(false);
        
        setCurrentAnalysis({
          ...response.data,
          language,
          userInfo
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

  const renderField = (field: keyof UserInfo) => {
    return (
      <div key={field} className="space-y-2">
        <label className="block text-sm sm:text-base font-medium text-gray-700 dark:text-gray-300">
          {t(`interactive.questions.${field}.label`)}
        </label>
        <input
          type="text"
          value={userInfo[field]}
          onChange={(e) => handleInputChange(field, e.target.value)}
          placeholder={t(`interactive.questions.${field}.placeholder`)}
          className={`w-full p-3 sm:p-4 border-2 border-gray-200 dark:border-gray-700 rounded-xl 
            focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none 
            bg-white dark:bg-gray-800 text-gray-900 dark:text-white 
            placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200 
            text-sm sm:text-base touch-manipulation
            ${isRTL ? 'text-right' : 'text-left'}`}
          dir={isRTL ? 'rtl' : 'ltr'}
          disabled={isAnalyzing}
        />
      </div>
    );
  };

  const currentStepData = steps[currentStep];
  const StepIcon = currentStepData.icon;
  const isLastStep = currentStep === steps.length - 1;
  const canProceed = validateStep(currentStep);

  return (
    <div className={`w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 ${isRTL ? 'rtl' : 'ltr'}`}>
      {/* Header */}
      <div className="text-center mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4">
          <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
            <StepIcon className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent text-center">
            {t('interactive.title')}
          </h1>
        </div>
        <p className="text-base sm:text-lg lg:text-xl text-gray-600 dark:text-gray-300 px-2">
          {t('interactive.subtitle')}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="mb-6 sm:mb-8">
        <div className="flex items-center justify-between mb-3 sm:mb-4 overflow-x-auto pb-2">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = index === currentStep;
            const isCompleted = index < currentStep;
            
            return (
              <div key={index} className="flex items-center flex-shrink-0">
                <div className={`flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 transition-all duration-200 ${
                  isActive 
                    ? 'border-blue-500 bg-blue-500 text-white' 
                    : isCompleted 
                    ? 'border-green-500 bg-green-500 text-white'
                    : 'border-gray-300 dark:border-gray-600 text-gray-400'
                }`}>
                  <Icon className="w-3 h-3 sm:w-5 sm:h-5" />
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-8 sm:w-16 h-0.5 mx-1 sm:mx-2 ${
                    isCompleted ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                  }`} />
                )}
              </div>
            );
          })}
        </div>
        <div className="text-center">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white px-2">
            {currentStepData.title}
          </h2>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 lg:p-8 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="space-y-4 sm:space-y-6">
          {currentStepData.fields.map(field => renderField(field as keyof UserInfo))}
        </div>

        {/* Navigation */}
        <div className="flex flex-col sm:flex-row items-center justify-between mt-6 sm:mt-8 gap-4 sm:gap-0">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors touch-manipulation active:scale-95"
          >
            <ChevronLeft className={`w-4 h-4 sm:w-5 sm:h-5 ${isRTL ? 'rotate-180' : ''}`} />
            <span className="text-sm sm:text-base">{t('interactive.buttons.back')}</span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
            {currentStep > 0 && (
              <button
                onClick={handlePrevious}
                disabled={isAnalyzing}
                className="flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl transition-all duration-200 disabled:opacity-50 text-sm sm:text-base touch-manipulation active:scale-95 flex-1 sm:flex-initial justify-center"
              >
                <ChevronLeft className={`w-4 h-4 sm:w-5 sm:h-5 ${isRTL ? 'rotate-180' : ''}`} />
                <span className="hidden sm:inline">{t('interactive.buttons.previous')}</span>
                <span className="sm:hidden">السابق</span>
              </button>
            )}
            
            {isLastStep ? (
              <button
                onClick={handleAnalyze}
                disabled={!canProceed || isAnalyzing}
                className="flex items-center gap-2 sm:gap-3 px-6 sm:px-8 py-2.5 sm:py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold rounded-xl transition-all duration-200 disabled:cursor-not-allowed transform hover:scale-105 disabled:hover:scale-100 text-sm sm:text-base touch-manipulation active:scale-95 flex-1 sm:flex-initial justify-center"
              >
                {isAnalyzing ? (
                  <>  
                    <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                    <span>{t('interactive.buttons.analyzing')}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>{t('interactive.buttons.analyze')}</span>
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleNext}
                disabled={!canProceed || isAnalyzing}
                className="flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold rounded-xl transition-all duration-200 disabled:cursor-not-allowed text-sm sm:text-base touch-manipulation active:scale-95 flex-1 sm:flex-initial justify-center"
              >
                <span>{t('interactive.buttons.next')}</span>
                <ChevronRight className={`w-4 h-4 sm:w-5 sm:h-5 ${isRTL ? 'rotate-180' : ''}`} />
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Analysis Steps Modal */}
      <AnalysisSteps 
        isVisible={showAnalysisSteps}
        currentStep={currentAnalysisStep}
        onComplete={() => setShowAnalysisSteps(false)}
      />
      
      {/* Error Display */}
      {analysisError && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {t('status.errorOccurred')}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {analysisError}
              </p>
              <button
                onClick={() => setAnalysisError(null)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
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