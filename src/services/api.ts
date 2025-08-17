import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('snapway_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('snapway_admin_token');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

interface UserInfo {
  name: string;
  targetAudience: string;
  budget: string;
  location: string;
  timeline: string;
  experience: string;
  goals: string;
}

export interface AnalysisRequest {
  idea: string;
  language: 'ar' | 'en';
  userInfo?: UserInfo;
}

export interface AnalysisResult {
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
  userInfo?: UserInfo;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Analysis API
export const analysisApi = {
  analyze: async (request: AnalysisRequest): Promise<ApiResponse<AnalysisResult>> => {
    const response = await api.post('/analysis/analyze', request);
    return response.data;
  },
  
  getHistory: async (page = 1, limit = 10, language?: 'ar' | 'en') => {
    const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
    if (language) params.append('language', language);
    
    const response = await api.get(`/analysis/history?${params}`);
    return response.data;
  },
  
  getById: async (id: string) => {
    const response = await api.get(`/analysis/${id}`);
    return response.data;
  },
  
  getStats: async () => {
    const response = await api.get('/analysis/stats/overview');
    return response.data;
  }
};

// Auth API
export const authApi = {
  login: async (email: string, password: string) => {
    console.log('🔗 API: بدء طلب تسجيل الدخول');
    console.log('🌐 API Base URL:', API_BASE_URL);
    console.log('📧 API: الإيميل المرسل:', email);
    console.log('🔑 API: كلمة المرور:', password ? 'موجودة' : 'فارغة');
    
    try {
      console.log('📤 API: إرسال POST request إلى /auth/login');
      const response = await api.post('/auth/login', { email, password });
      
      console.log('📥 API: استجابة الخادم الكاملة:', response);
      console.log('📊 API: حالة الاستجابة:', response.status);
      console.log('📋 API: بيانات الاستجابة:', response.data);
      console.log('🔍 API: headers الاستجابة:', response.headers);
      
      return response.data;
    } catch (error: any) {
      console.error('💥 API: خطأ في طلب تسجيل الدخول:', error);
      console.error('📊 API: تفاصيل الخطأ:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        url: error.config?.url,
        method: error.config?.method
      });
      throw error;
    }
  },
  
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },
  
  changePassword: async (currentPassword: string, newPassword: string) => {
    const response = await api.post('/auth/change-password', {
      currentPassword,
      newPassword
    });
    return response.data;
  }
};

// Settings API
export const settingsApi = {
  getAll: async () => {
    const response = await api.get('/settings');
    return response.data;
  },
  
  checkApiKeyStatus: async () => {
    const response = await api.get('/settings/api-key-status');
    return response.data;
  },
  
  update: async (key: string, value: string) => {
    const response = await api.put(`/settings/${key}`, { value });
    return response.data;
  },
  
  testOpenRouter: async (apiKey: string) => {
    const response = await api.post('/settings/test-openrouter', { apiKey });
    return response.data;
  },
  
  getModels: async () => {
    const response = await api.get('/settings/models');
    return response.data;
  },
  
  reset: async (key: string) => {
    const response = await api.delete(`/settings/${key}`);
    return response.data;
  }
};

export default api;