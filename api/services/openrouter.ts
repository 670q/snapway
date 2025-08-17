import axios from 'axios';
import { createClient } from '@supabase/supabase-js';
import { supabaseConfig } from '../../supabase/config.js';

const supabase = createClient(supabaseConfig.url, supabaseConfig.serviceRoleKey);

interface UserInfo {
  name: string;
  targetAudience: string;
  budget: string;
  location: string;
  timeline: string;
  experience: string;
  goals: string;
}

interface AnalysisRequest {
  idea: string;
  language: 'ar' | 'en';
  userId?: string;
  userInfo?: UserInfo;
}

interface AnalysisResult {
  success: boolean;
  data?: {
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
  };
  error?: string;
}

export class OpenRouterService {
  private async getApiKey(): Promise<string | null> {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'openrouter_api_key')
        .single();

      if (error || !data) {
        return null;
      }

      return data.value;
    } catch (error) {
      return null;
    }
  }

  private formatUserInfo(userInfo: UserInfo, language: 'ar' | 'en'): string {
    if (language === 'ar') {
      return `معلومات إضافية عن المشروع:
- الاسم: ${userInfo.name}
- الجمهور المستهدف: ${userInfo.targetAudience}
- الميزانية المتوقعة: ${userInfo.budget}
- الموقع المستهدف: ${userInfo.location}
- الجدول الزمني: ${userInfo.timeline}
- مستوى الخبرة: ${userInfo.experience}
- الأهداف الرئيسية: ${userInfo.goals}
`;
    } else {
      return `Additional project information:
- Name: ${userInfo.name}
- Target Audience: ${userInfo.targetAudience}
- Expected Budget: ${userInfo.budget}
- Target Location: ${userInfo.location}
- Timeline: ${userInfo.timeline}
- Experience Level: ${userInfo.experience}
- Main Goals: ${userInfo.goals}
`;
    }
  }

  async getAvailableModels(): Promise<{ success: boolean; models?: string[]; error?: string }> {
    try {
      const apiKey = await this.getApiKey();
      if (!apiKey || apiKey.trim() === '') {
        return {
          success: false,
          error: 'OpenRouter API key not configured. Please add your API key in admin settings.'
        };
      }

      const response = await axios.get(
        'https://openrouter.ai/api/v1/models',
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const models = response.data.data
        .filter((model: any) => !model.id.includes('free') && model.pricing?.prompt)
        .map((model: any) => model.id)
        .slice(0, 20); // أخذ أول 20 نموذج

      return {
        success: true,
        models
      };
    } catch (error: any) {
      console.error('Failed to fetch models:', error.response?.data || error.message);
      return {
        success: false,
        error: 'Failed to fetch available models'
      };
    }
  }

  async testApiKey(apiKey: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await axios.get(
        'https://openrouter.ai/api/v1/models',
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error?.message || 'Invalid API key'
      };
    }
  }

  private async getModel(): Promise<string> {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'ai_model')
        .single();

      if (error || !data) {
        return 'openai/gpt-4o-mini';
      }

      return data.value;
    } catch (error) {
      return 'openai/gpt-4o-mini';
    }
  }

  private getPrompt(idea: string, language: 'ar' | 'en', userInfo?: UserInfo): string {
    const userInfoSection = userInfo ? this.formatUserInfo(userInfo, language) : '';
    
    if (language === 'ar') {
      return `قم بتحليل فكرة المشروع التالية بشكل شامل ومفصل:

"${idea}"

${userInfoSection}

يجب أن يتضمن التحليل:
1. عنوان مناسب للفكرة
2. ملخص موجز للفكرة مع مراعاة المعلومات المقدمة
3. تحليل السوق والجمهور المستهدف بناءً على البيانات المتوفرة
4. الجدوى التقنية وإمكانية التنفيذ مع مراعاة مستوى الخبرة
5. التوقعات المالية والاستثمار المطلوب بناءً على الميزانية المحددة
6. المخاطر المحتملة مع مراعاة الجدول الزمني والموقع
7. التوصيات لتحسين الفكرة بناءً على الأهداف المحددة
8. تقييم عام من 1-10
9. هل الفكرة مناسبة لتطوير موقع ويب؟

أرجع النتيجة بصيغة JSON مع الحقول التالية:
{
  "title": "عنوان الفكرة",
  "summary": "ملخص الفكرة مع مراعاة المعلومات المقدمة",
  "marketAnalysis": "تحليل السوق مع التركيز على الجمهور المستهدف والموقع",
  "technicalFeasibility": "الجدوى التقنية مع مراعاة مستوى الخبرة",
  "financialProjection": "التوقعات المالية بناءً على الميزانية والجدول الزمني",
  "risks": ["قائمة المخاطر مع مراعاة العوامل المحددة"],
  "recommendations": ["قائمة التوصيات المخصصة بناءً على الأهداف"],
  "score": رقم من 1-10,
  "isSnapWebSuitable": true/false,
  "snapWebReason": "سبب الملاءمة أو عدمها لتطوير الويب"
}`;
    } else {
      return `Analyze the following project idea comprehensively and in detail:

"${idea}"

${userInfoSection}

The analysis should include:
1. Appropriate title for the idea
2. Brief summary of the idea considering the provided information
3. Market analysis and target audience based on available data
4. Technical feasibility and implementation possibility considering experience level
5. Financial projections and required investment based on specified budget
6. Potential risks considering timeline and location factors
7. Recommendations for improving the idea based on stated goals
8. Overall rating from 1-10
9. Is the idea suitable for web development?

Return the result in JSON format with the following fields:
{
  "title": "Idea title",
  "summary": "Idea summary considering provided information",
  "marketAnalysis": "Market analysis focusing on target audience and location",
  "technicalFeasibility": "Technical feasibility considering experience level",
  "financialProjection": "Financial projections based on budget and timeline",
  "risks": ["List of risks considering specified factors"],
  "recommendations": ["List of customized recommendations based on goals"],
  "score": number from 1-10,
  "isSnapWebSuitable": true/false,
  "snapWebReason": "Reason for web development suitability or not"
}`;
    }
  }

  async analyzeIdea(request: AnalysisRequest): Promise<AnalysisResult> {
    try {
      const apiKey = await this.getApiKey();
      if (!apiKey || apiKey.trim() === '') {
        const errorMessage = request.language === 'ar' 
          ? 'مفتاح OpenRouter API غير مُعدّ. يرجى الذهاب إلى لوحة الإدارة وإضافة مفتاح API صحيح.'
          : 'OpenRouter API key is not configured. Please go to admin panel and add a valid API key.';
        return {
          success: false,
          error: errorMessage
        };
      }

      const model = await this.getModel();
      const prompt = this.getPrompt(request.idea, request.language, request.userInfo);

      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: model,
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 2000
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://snapway.app',
            'X-Title': 'SnapWay - AI Project Analysis'
          }
        }
      );

      const content = response.data.choices[0]?.message?.content;
      if (!content) {
        return {
          success: false,
          error: 'No response from AI model'
        };
      }

      // Extract JSON from response
      let analysisData;
      try {
        // Try to find JSON in the response
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          throw new Error('No JSON found in response');
        }
        
        // Clean the JSON string
        let jsonString = jsonMatch[0];
        
        // Remove any trailing commas before closing braces/brackets
        jsonString = jsonString.replace(/,\s*([}\]])/g, '$1');
        
        // Parse the JSON
        analysisData = JSON.parse(jsonString);
        
        // Validate required fields
        if (!analysisData.title || !analysisData.summary) {
          throw new Error('Missing required fields in response');
        }
        
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        console.error('Raw content:', content);
        
        return {
          success: false,
          error: request.language === 'ar' 
            ? 'فشل في معالجة استجابة الذكاء الاصطناعي. يرجى المحاولة مرة أخرى.'
            : 'Failed to process AI response. Please try again.'
        };
      }

      // Log the analysis
      await this.logAnalysis({
        idea: request.idea,
        language: request.language,
        userId: request.userId,
        result: analysisData,
        model: model
      });

      return {
        success: true,
        data: analysisData
      };
    } catch (error: any) {
      console.error('OpenRouter API Error:', error.response?.data || error.message);
      
      let errorMessage = 'Failed to analyze idea. Please try again.';
      
      if (error.response?.status === 401) {
        errorMessage = request.language === 'ar'
          ? 'مفتاح OpenRouter API غير صحيح. يرجى التحقق من المفتاح في لوحة الإدارة.'
          : 'Invalid OpenRouter API key. Please check your API key in admin panel.';
      } else if (error.response?.status === 429) {
        errorMessage = request.language === 'ar'
          ? 'تم تجاوز الحد المسموح للطلبات. يرجى المحاولة لاحقاً.'
          : 'Rate limit exceeded. Please try again later.';
      } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
        errorMessage = request.language === 'ar'
          ? 'فشل في الاتصال بخدمة OpenRouter. يرجى التحقق من الاتصال بالإنترنت.'
          : 'Failed to connect to OpenRouter service. Please check your internet connection.';
      } else {
        errorMessage = request.language === 'ar'
          ? 'فشل في تحليل الفكرة. يرجى المحاولة مرة أخرى.'
          : 'Failed to analyze idea. Please try again.';
      }
      
      return {
        success: false,
        error: errorMessage
      };
    }
  }

  private async logAnalysis(logData: any): Promise<void> {
    try {
      await supabase.from('analysis_logs').insert({
        idea: logData.idea,
        language: logData.language,
        user_id: logData.userId,
        model_used: logData.model,
        created_at: new Date().toISOString()
      });

      await supabase.from('analysis_results').insert({
        idea: logData.idea,
        title: logData.result.title,
        summary: logData.result.summary,
        market_analysis: logData.result.marketAnalysis,
        technical_feasibility: logData.result.technicalFeasibility,
        financial_projection: logData.result.financialProjection,
        risks: logData.result.risks,
        recommendations: logData.result.recommendations,
        score: logData.result.score,
        is_snapweb_suitable: logData.result.isSnapWebSuitable,
        snapweb_reason: logData.result.snapWebReason,
        language: logData.language,
        user_id: logData.userId,
        created_at: new Date().toISOString()
      });
    } catch (error) {
      console.error('Failed to log analysis:', error);
    }
  }
}

export const openRouterService = new OpenRouterService();