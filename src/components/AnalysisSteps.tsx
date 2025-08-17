import React, { useState, useEffect } from 'react';
import { CheckCircle, Clock, TrendingUp, Users, Target, Lightbulb, BarChart3, DollarSign } from 'lucide-react';
import useTranslation from '@/hooks/useTranslation';
import { useLanguage } from '@/contexts/LanguageContext';

interface AnalysisStep {
  id: string;
  titleKey: string;
  descriptionKey: string;
  icon: React.ComponentType<any>;
  duration: number; // in milliseconds
}

const analysisSteps: AnalysisStep[] = [
  {
    id: 'market-analysis',
    titleKey: 'analysisSteps.marketAnalysis.title',
    descriptionKey: 'analysisSteps.marketAnalysis.description',
    icon: TrendingUp,
    duration: 3000
  },
  {
    id: 'competitor-analysis',
    titleKey: 'analysisSteps.competitorAnalysis.title',
    descriptionKey: 'analysisSteps.competitorAnalysis.description',
    icon: Users,
    duration: 2500
  },
  {
    id: 'target-audience',
    titleKey: 'analysisSteps.targetAudience.title',
    descriptionKey: 'analysisSteps.targetAudience.description',
    icon: Target,
    duration: 2000
  },
  {
    id: 'feasibility-study',
    titleKey: 'analysisSteps.feasibilityStudy.title',
    descriptionKey: 'analysisSteps.feasibilityStudy.description',
    icon: BarChart3,
    duration: 3500
  },
  {
    id: 'revenue-model',
    titleKey: 'analysisSteps.revenueModel.title',
    descriptionKey: 'analysisSteps.revenueModel.description',
    icon: DollarSign,
    duration: 2000
  },
  {
    id: 'recommendations',
    titleKey: 'analysisSteps.recommendations.title',
    descriptionKey: 'analysisSteps.recommendations.description',
    icon: Lightbulb,
    duration: 2500
  }
];

interface AnalysisStepsProps {
  isVisible: boolean;
  currentStep: number;
  onComplete?: () => void;
}

const AnalysisSteps: React.FC<AnalysisStepsProps> = ({ 
  isVisible, 
  currentStep, 
  onComplete 
}) => {
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [inProgressStep, setInProgressStep] = useState<number | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!isVisible) {
      // Reset state when modal is hidden
      setCompletedSteps([]);
      setInProgressStep(null);
      setHasError(false);
      return;
    }

    try {
      // Validate currentStep
      if (currentStep < 0 || currentStep >= analysisSteps.length) {
        console.warn('Invalid currentStep:', currentStep);
        setHasError(true);
        return;
      }

      // Update completed steps
      const newCompletedSteps = Array.from({ length: currentStep }, (_, i) => i);
      setCompletedSteps(newCompletedSteps);
      
      // Set current step as in progress
      if (currentStep < analysisSteps.length) {
        setInProgressStep(currentStep);
      } else {
        setInProgressStep(null);
      }
    } catch (error) {
      console.error('Error updating analysis steps:', error);
      setHasError(true);
    }
  }, [isVisible, currentStep]);

  if (!isVisible) return null;

  // Error fallback
  if (hasError) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 max-w-md w-full text-center">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
            <svg className="w-6 h-6 sm:w-8 sm:h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-2">
            {t('status.analysisError')}
          </h3>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-3 sm:mb-4">
            {t('status.analysisStepsError')}
          </p>
          <button
            onClick={onComplete}
            className="px-4 py-2 sm:px-6 sm:py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm sm:text-base min-h-[44px] touch-manipulation active:scale-95"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    );
  }

  const progress = ((currentStep + 1) / analysisSteps.length) * 100;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl max-w-2xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-gray-100">
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2">
            {t('analysisSteps.analyzing')}
          </h2>
          <div className="w-full bg-gray-200 rounded-full h-2 sm:h-3 mb-3 sm:mb-4">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 sm:h-3 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs sm:text-sm text-gray-600">
            {t('analysisSteps.stepProgress', { current: currentStep + 1, total: analysisSteps.length })}
          </p>
        </div>

        {/* Steps List */}
        <div className="p-3 sm:p-6 space-y-3 sm:space-y-4">
          {analysisSteps.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = completedSteps.includes(index);
            const isCurrent = inProgressStep === index;
            const isPending = !isCompleted && !isCurrent;

            return (
              <div 
                key={step.id}
                className={`flex items-center p-3 sm:p-4 rounded-lg sm:rounded-xl transition-all duration-300 ${
                  isCompleted 
                    ? 'bg-green-50 border-2 border-green-200' 
                    : isCurrent 
                    ? 'bg-blue-50 border-2 border-blue-200 shadow-md' 
                    : 'bg-gray-50 border-2 border-gray-100'
                }`}
              >
                {/* Icon */}
                <div className={`flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center mr-3 sm:mr-4 ${
                  isCompleted 
                    ? 'bg-green-500 text-white' 
                    : isCurrent 
                    ? 'bg-blue-500 text-white animate-pulse' 
                    : 'bg-gray-300 text-gray-500'
                }`}>
                  {isCompleted ? (
                    <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6" />
                  ) : isCurrent ? (
                    <Clock className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" />
                  ) : (
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className={`font-semibold mb-1 text-sm sm:text-base ${
                    isCompleted 
                      ? 'text-green-800' 
                      : isCurrent 
                      ? 'text-blue-800' 
                      : 'text-gray-600'
                  }`}>
                    {t(step.titleKey)}
                  </h3>
                  <p className={`text-xs sm:text-sm leading-relaxed ${
                    isCompleted 
                      ? 'text-green-600' 
                      : isCurrent 
                      ? 'text-blue-600' 
                      : 'text-gray-500'
                  }`}>
                    {t(step.descriptionKey)}
                  </p>
                </div>

                {/* Status */}
                <div className="flex-shrink-0 ml-2">
                  {isCompleted && (
                    <span className="text-green-600 text-xs sm:text-sm font-medium">
                      {t('analysisSteps.completed')}
                    </span>
                  )}
                  {isCurrent && (
                    <span className="text-blue-600 text-xs sm:text-sm font-medium animate-pulse">
                      {t('analysisSteps.inProgress')}
                    </span>
                  )}
                  {isPending && (
                    <span className="text-gray-400 text-xs sm:text-sm">
                      {t('analysisSteps.pending')}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-6 border-t border-gray-100 bg-gray-50 rounded-b-xl sm:rounded-b-2xl">
          <div className="flex items-center justify-center text-xs sm:text-sm text-gray-600">
            <Clock className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
            {t('analysisSteps.duration')}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisSteps;
export { analysisSteps };