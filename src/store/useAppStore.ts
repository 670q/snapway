import { create } from 'zustand';

interface UserInfo {
  name: string;
  targetAudience: string;
  budget: string;
  location: string;
  timeline: string;
  experience: string;
  goals: string;
}

interface AnalysisResult {
  id?: string;
  title: string;
  summary: string;
  marketAnalysis: string;
  technicalFeasibility: string;
  financialProjection: string;
  risks: string[];
  recommendations: string[];
  score: number;
  isSnapWebSuitable: boolean;
  snapWebReason?: string;
  language: 'ar' | 'en';
  createdAt?: string;
  userInfo?: UserInfo;
}

interface AppState {
  // Language
  language: 'ar' | 'en';
  setLanguage: (language: 'ar' | 'en') => void;
  
  // Analysis
  currentAnalysis: AnalysisResult | null;
  setCurrentAnalysis: (analysis: AnalysisResult | null) => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (isAnalyzing: boolean) => void;
  
  // Admin
  isAdmin: boolean;
  adminToken: string | null;
  setAdminAuth: (token: string | null) => void;
  
  // UI State
  showAnalysisResult: boolean;
  setShowAnalysisResult: (show: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Language
  language: 'en',
  setLanguage: (language) => set({ language }),
  
  // Analysis
  currentAnalysis: null,
  setCurrentAnalysis: (analysis) => set({ currentAnalysis: analysis }),
  isAnalyzing: false,
  setIsAnalyzing: (isAnalyzing) => set({ isAnalyzing }),
  
  // Admin
  isAdmin: false,
  adminToken: localStorage.getItem('snapway_admin_token'),
  setAdminAuth: (token) => {
    if (token) {
      localStorage.setItem('snapway_admin_token', token);
      set({ adminToken: token, isAdmin: true });
    } else {
      localStorage.removeItem('snapway_admin_token');
      set({ adminToken: null, isAdmin: false });
    }
  },
  
  // UI State
  showAnalysisResult: false,
  setShowAnalysisResult: (show) => set({ showAnalysisResult: show })
}));

// Initialize admin state from localStorage
const token = localStorage.getItem('snapway_admin_token');
if (token) {
  useAppStore.setState({ adminToken: token, isAdmin: true });
}