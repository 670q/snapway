import { useState } from 'react';
import { 
  ArrowLeft, 
  Star, 
  TrendingUp, 
  Wrench, 
  DollarSign, 
  AlertTriangle, 
  CheckCircle, 
  ExternalLink,
  Copy,
  Download
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { toast } from 'sonner';
import { useTranslation } from '@/hooks/useTranslation';
import { useLanguage } from '@/contexts/LanguageContext';

interface AnalysisResultProps {
  onBack?: () => void;
}

export default function AnalysisResult({ onBack }: AnalysisResultProps) {
  const { currentAnalysis, setShowAnalysisResult } = useAppStore();
  const { t } = useTranslation();
  const { language, isRTL } = useLanguage();
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  if (!currentAnalysis) return null;



  const handleBack = () => {
    setShowAnalysisResult(false);
    onBack?.();
  };

  const copyToClipboard = async (text: string, section: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(section);
      toast.success(t('results.copied'));
      setTimeout(() => setCopiedSection(null), 2000);
    } catch (error) {
      toast.error(t('status.error'));
    }
  };

  const handleSnapWebRedirect = () => {
    const snapWebUrl = 'https://snapweb.app/build';
    const projectData = {
      title: currentAnalysis.title,
      description: currentAnalysis.summary,
      requirements: currentAnalysis.recommendations.join(', ')
    };
    
    const url = `${snapWebUrl}?data=${encodeURIComponent(JSON.stringify(projectData))}`;
    window.open(url, '_blank');
  };

  const downloadReport = () => {
    const reportContent = `
${t('results.analysisReport')}
${'='.repeat(50)}

${t('results.summary')}:
${currentAnalysis.summary}

${t('results.marketAnalysis')}:
${currentAnalysis.marketAnalysis}

${t('results.technicalFeasibility')}:
${currentAnalysis.technicalFeasibility}

${t('results.financialProjection')}:
${currentAnalysis.financialProjection}

${t('results.risks')}:
${currentAnalysis.risks.map(risk => `• ${risk}`).join('\n')}

${t('results.recommendations')}:
${currentAnalysis.recommendations.map(rec => `• ${rec}`).join('\n')}

${t('results.overallScore')}: ${currentAnalysis.score}/10

${t('results.snapWebSuitable')}: ${currentAnalysis.isSnapWebSuitable ? t('results.suitable') : t('results.notSuitable')}
${currentAnalysis.snapWebReason ? `\n${currentAnalysis.snapWebReason}` : ''}
    `;

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analysis-report-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 8) return 'bg-green-100 border-green-200';
    if (score >= 6) return 'bg-yellow-100 border-yellow-200';
    return 'bg-red-100 border-red-200';
  };

  const Section = ({ title, content, icon: Icon, copyKey }: {
    title: string;
    content: string | string[];
    icon: any;
    copyKey: string;
  }) => (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
            <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
        </div>
        <button
          onClick={() => copyToClipboard(
            Array.isArray(content) ? content.join('\n') : content,
            copyKey
          )}
          className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors min-h-[44px] min-w-[44px] touch-manipulation active:scale-95 flex items-center justify-center"
          title={t('results.copy')}
        >
          {copiedSection === copyKey ? (
            <CheckCircle className="w-4 h-4 text-green-500" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
        </button>
      </div>
      
      {Array.isArray(content) ? (
        <ul className={`space-y-2 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
          {content.map((item, index) => (
            <li key={index} className="flex items-start gap-2 text-sm sm:text-base text-gray-700 dark:text-gray-300">
              <span className="text-blue-500 mt-1">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className={`text-sm sm:text-base text-gray-700 dark:text-gray-300 leading-relaxed ${
          language === 'ar' ? 'text-right' : 'text-left'
        }`}>
          {content}
        </p>
      )}
    </div>
  );

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${language === 'ar' ? 'rtl' : 'ltr'}`}>
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 sm:mb-8 gap-3 sm:gap-0">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors text-sm sm:text-base touch-manipulation active:scale-95"
          >
            <ArrowLeft className={`w-4 h-4 sm:w-5 sm:h-5 ${language === 'ar' ? 'rotate-180' : ''}`} />
            <span>{t('common.backToHome')}</span>
          </button>
          
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <button
              onClick={downloadReport}
              className="flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors text-sm sm:text-base min-h-[44px] touch-manipulation active:scale-95 flex-1 sm:flex-none justify-center"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">{t('results.downloadReport')}</span>
              <span className="sm:hidden">{t('common.download')}</span>
            </button>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2 px-2">
            {currentAnalysis.title}
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">{t('results.analysisReport')}</p>
        </div>

        {/* Score Card */}
        <div className={`max-w-md mx-auto mb-6 sm:mb-8 p-4 sm:p-6 rounded-xl border-2 ${
          getScoreBgColor(currentAnalysis.score)
        } dark:bg-gray-800 dark:border-gray-600`}>
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Star className={`w-5 h-5 sm:w-6 sm:h-6 ${getScoreColor(currentAnalysis.score)}`} />
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">{t('results.overallScore')}</h3>
            </div>
            <div className={`text-3xl sm:text-4xl font-bold ${getScoreColor(currentAnalysis.score)}`}>
              {currentAnalysis.score}
              <span className="text-base sm:text-lg text-gray-500 dark:text-gray-400"> {t('results.outOf10')}</span>
            </div>
          </div>
        </div>

        {/* Analysis Sections */}
        <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
          <Section
            title={t('results.summary')}
            content={currentAnalysis.summary}
            icon={TrendingUp}
            copyKey="summary"
          />
          
          <Section
            title={t('results.marketAnalysis')}
            content={currentAnalysis.marketAnalysis}
            icon={TrendingUp}
            copyKey="market"
          />
          
          <Section
            title={t('results.technicalFeasibility')}
            content={currentAnalysis.technicalFeasibility}
            icon={Wrench}
            copyKey="technical"
          />
          
          <Section
            title={t('results.financialProjection')}
            content={currentAnalysis.financialProjection}
            icon={DollarSign}
            copyKey="financial"
          />
          
          <Section
            title={t('results.risks')}
            content={currentAnalysis.risks}
            icon={AlertTriangle}
            copyKey="risks"
          />
          
          <Section
            title={t('results.recommendations')}
            content={currentAnalysis.recommendations}
            icon={CheckCircle}
            copyKey="recommendations"
          />
        </div>

        {/* SnapWeb Integration */}
        {currentAnalysis.isSnapWebSuitable && (
          <div className="max-w-4xl mx-auto mt-6 sm:mt-8">
            <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-xl p-4 sm:p-6 border border-green-200 dark:border-green-700">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-base sm:text-lg font-semibold text-green-800 dark:text-green-300 mb-2">
                    {t('results.snapWebSuitable')}
                  </h3>
                  <p className="text-sm sm:text-base text-green-700 dark:text-green-400 mb-4 sm:mb-0">
                    {currentAnalysis.snapWebReason}
                  </p>
                </div>
                <button
                  onClick={handleSnapWebRedirect}
                  className="flex items-center gap-2 px-4 sm:px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors text-sm sm:text-base min-h-[44px] touch-manipulation active:scale-95 w-full sm:w-auto justify-center"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>{t('results.buildWithSnapWeb')}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}