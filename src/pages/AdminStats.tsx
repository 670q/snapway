import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Globe, 
  Calendar, 
  ArrowLeft,
  Download,
  RefreshCw,
  Eye
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { analysisApi } from '@/services/api';
import { toast } from 'sonner';
import LanguageToggle from '@/components/LanguageToggle';

interface AnalysisStats {
  totalAnalyses: number;
  languageDistribution: {
    arabic: number;
    english: number;
  };
  averageScore: number;
  snapwebSuitability: {
    suitable: number;
    notSuitable: number;
  };
  recentAnalyses: Array<{
    id: string;
    idea: string;
    language: string;
    score: number;
    created_at: string;
  }>;
}

interface AnalysisHistory {
  id: string;
  idea: string;
  language: string;
  score: number;
  snapweb_suitable: boolean;
  created_at: string;
}

export default function AdminStats() {
  const navigate = useNavigate();
  const { language, isAdmin } = useAppStore();
  const [stats, setStats] = useState<AnalysisStats | null>(null);
  const [history, setHistory] = useState<AnalysisHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');

  const texts = {
    en: {
      title: 'Analytics Dashboard',
      subtitle: 'Comprehensive analysis statistics and insights',
      backToAdmin: 'Back to Admin',
      totalAnalyses: 'Total Analyses',
      averageScore: 'Average Score',
      languageDistribution: 'Language Distribution',
      snapwebSuitability: 'SnapWeb Suitability',
      recentAnalyses: 'Recent Analyses',
      analysisHistory: 'Analysis History',
      arabic: 'Arabic',
      english: 'English',
      suitable: 'Suitable',
      notSuitable: 'Not Suitable',
      refresh: 'Refresh',
      refreshing: 'Refreshing...',
      exportData: 'Export Data',
      viewDetails: 'View Details',
      filterByLanguage: 'Filter by Language',
      allLanguages: 'All Languages',
      noData: 'No analysis data available',
      loadingStats: 'Loading statistics...',
      page: 'Page',
      of: 'of',
      previous: 'Previous',
      next: 'Next',
      score: 'Score',
      date: 'Date',
      idea: 'Idea'
    },
    ar: {
      title: 'لوحة التحليلات',
      subtitle: 'إحصائيات ورؤى شاملة للتحليلات',
      backToAdmin: 'العودة للإدارة',
      totalAnalyses: 'إجمالي التحليلات',
      averageScore: 'متوسط النقاط',
      languageDistribution: 'توزيع اللغات',
      snapwebSuitability: 'ملاءمة SnapWeb',
      recentAnalyses: 'التحليلات الحديثة',
      analysisHistory: 'تاريخ التحليلات',
      arabic: 'العربية',
      english: 'الإنجليزية',
      suitable: 'مناسب',
      notSuitable: 'غير مناسب',
      refresh: 'تحديث',
      refreshing: 'جاري التحديث...',
      exportData: 'تصدير البيانات',
      viewDetails: 'عرض التفاصيل',
      filterByLanguage: 'تصفية حسب اللغة',
      allLanguages: 'جميع اللغات',
      noData: 'لا توجد بيانات تحليل متاحة',
      loadingStats: 'جاري تحميل الإحصائيات...',
      page: 'صفحة',
      of: 'من',
      previous: 'السابق',
      next: 'التالي',
      score: 'النقاط',
      date: 'التاريخ',
      idea: 'الفكرة'
    }
  };

  const t = texts[language];

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login');
      return;
    }
    loadData();
  }, [isAdmin, navigate, currentPage, selectedLanguage]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load stats
      const statsResponse = await analysisApi.getStats();
      if (statsResponse.success) {
        setStats(statsResponse.data);
      }

      // Load history
      const historyResponse = await analysisApi.getHistory(
        currentPage,
        10,
        selectedLanguage === 'all' ? undefined : (selectedLanguage as 'ar' | 'en')
      );
      
      if (historyResponse.success) {
        setHistory(historyResponse.data.analyses);
        setTotalPages(historyResponse.data.totalPages);
      }
    } catch (error) {
      toast.error('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
    toast.success('Statistics refreshed');
  };

  const handleExport = () => {
    if (!stats || !history.length) {
      toast.error('No data to export');
      return;
    }

    const exportData = {
      stats,
      history,
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `snapway-analytics-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('Data exported successfully');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (loading && !stats) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">{t.loadingStats}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${language === 'ar' ? 'rtl' : 'ltr'}`}>
      {/* Top Language Toggle */}
      <div className="absolute top-4 right-4 z-20">
        <LanguageToggle variant="compact" />
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/admin')}
              className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <ArrowLeft className={`w-5 h-5 ${language === 'ar' ? 'rotate-180' : ''}`} />
              <span>{t.backToAdmin}</span>
            </button>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/50 rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? t.refreshing : t.refresh}</span>
            </button>
            
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{t.exportData}</span>
            </button>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {t.title}
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">{t.subtitle}</p>
        </div>

        {stats ? (
          <div className="max-w-7xl mx-auto">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Total Analyses */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {t.totalAnalyses}
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {stats.totalAnalyses.toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <BarChart3 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
              </div>

              {/* Average Score */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {t.averageScore}
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {stats.averageScore.toFixed(1)}/10
                    </p>
                  </div>
                  <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                </div>
              </div>

              {/* Language Distribution */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {t.languageDistribution}
                  </p>
                  <Globe className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">{t.arabic}</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {stats.languageDistribution.arabic}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">{t.english}</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {stats.languageDistribution.english}
                    </span>
                  </div>
                </div>
              </div>

              {/* SnapWeb Suitability */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {t.snapwebSuitability}
                  </p>
                  <Users className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">{t.suitable}</span>
                    <span className="font-medium text-green-600 dark:text-green-400">
                      {stats.snapwebSuitability.suitable}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">{t.notSuitable}</span>
                    <span className="font-medium text-red-600 dark:text-red-400">
                      {stats.snapwebSuitability.notSuitable}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Analyses */}
            {stats.recentAnalyses && stats.recentAnalyses.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 mb-8">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  {t.recentAnalyses}
                </h3>
                <div className="space-y-3">
                  {stats.recentAnalyses.map((analysis) => (
                    <div key={analysis.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {truncateText(analysis.idea, 60)}
                        </p>
                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-600 dark:text-gray-400">
                          <span>{analysis.language === 'ar' ? t.arabic : t.english}</span>
                          <span>{t.score}: {analysis.score}/10</span>
                          <span>{formatDate(analysis.created_at)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Analysis History */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {t.analysisHistory}
                </h3>
                
                <select
                  value={selectedLanguage}
                  onChange={(e) => {
                    setSelectedLanguage(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                >
                  <option value="all">{t.allLanguages}</option>
                  <option value="ar">{t.arabic}</option>
                  <option value="en">{t.english}</option>
                </select>
              </div>

              {history.length > 0 ? (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400">
                            {t.idea}
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400">
                            {t.score}
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400">
                            SnapWeb
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400">
                            {t.date}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {history.map((analysis) => (
                          <tr key={analysis.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="py-3 px-4">
                              <div>
                                <p className="font-medium text-gray-900 dark:text-white">
                                  {truncateText(analysis.idea, 50)}
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  {analysis.language === 'ar' ? t.arabic : t.english}
                                </p>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                analysis.score >= 8 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                                analysis.score >= 6 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                              }`}>
                                {analysis.score}/10
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                analysis.snapweb_suitable 
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                  : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                              }`}>
                                {analysis.snapweb_suitable ? t.suitable : t.notSuitable}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                              {formatDate(analysis.created_at)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-6">
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {t.page} {currentPage} {t.of} {totalPages}
                      </p>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                          disabled={currentPage === 1}
                          className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 dark:text-gray-300"
                        >
                          {t.previous}
                        </button>
                        
                        <button
                          onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                          disabled={currentPage === totalPages}
                          className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 dark:text-gray-300"
                        >
                          {t.next}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8">
                  <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">{t.noData}</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">{t.noData}</p>
          </div>
        )}
      </div>
    </div>
  );
}