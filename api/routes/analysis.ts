/**
 * Analysis API routes
 * Handle idea analysis and results
 */
import { Router, type Request, type Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { supabaseConfig } from '../../supabase/config.js';
import { openRouterService } from '../services/openrouter.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();
const supabase = createClient(supabaseConfig.url, supabaseConfig.serviceRoleKey);

interface AuthRequest extends Request {
  admin?: {
    id: string;
    email: string;
  };
}

/**
 * Analyze Idea
 * POST /api/analysis/analyze
 */
router.post('/analyze', optionalAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { idea, language = 'en' } = req.body;

    if (!idea || idea.trim().length === 0) {
      res.status(400).json({
        success: false,
        error: 'Idea is required'
      });
      return;
    }

    if (idea.length > 2000) {
      res.status(400).json({
        success: false,
        error: 'Idea is too long. Maximum 2000 characters allowed.'
      });
      return;
    }

    if (!['ar', 'en'].includes(language)) {
      res.status(400).json({
        success: false,
        error: 'Language must be either "ar" or "en"'
      });
      return;
    }

    // Analyze the idea using OpenRouter
    const result = await openRouterService.analyzeIdea({
      idea: idea.trim(),
      language,
      userId: req.admin?.id
    });

    if (!result.success) {
      res.status(500).json({
        success: false,
        error: result.error || 'Failed to analyze idea'
      });
      return;
    }

    res.json({
      success: true,
      data: result.data
    });
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Get Analysis History
 * GET /api/analysis/history
 */
router.get('/history', optionalAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, language } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let query = supabase
      .from('analysis_results')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(limit) - 1);

    if (language && ['ar', 'en'].includes(language as string)) {
      query = query.eq('language', language);
    }

    if (req.admin?.id) {
      query = query.eq('user_id', req.admin.id);
    }

    const { data: results, error } = await query;

    if (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch analysis history'
      });
      return;
    }

    // Get total count for pagination
    let countQuery = supabase
      .from('analysis_results')
      .select('*', { count: 'exact', head: true });

    if (language && ['ar', 'en'].includes(language as string)) {
      countQuery = countQuery.eq('language', language);
    }

    if (req.admin?.id) {
      countQuery = countQuery.eq('user_id', req.admin.id);
    }

    const { count } = await countQuery;

    res.json({
      success: true,
      data: {
        results: results || [],
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total: count || 0,
          totalPages: Math.ceil((count || 0) / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Get Analysis by ID
 * GET /api/analysis/:id
 */
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const { data: result, error } = await supabase
      .from('analysis_results')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !result) {
      res.status(404).json({
        success: false,
        error: 'Analysis not found'
      });
      return;
    }

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Get analysis error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Get Analysis Statistics
 * GET /api/analysis/stats
 */
router.get('/stats/overview', async (req: Request, res: Response): Promise<void> => {
  try {
    // Total analyses
    const { count: totalAnalyses } = await supabase
      .from('analysis_results')
      .select('*', { count: 'exact', head: true });

    // Analyses by language
    const { data: languageStats } = await supabase
      .from('analysis_results')
      .select('language')
      .then(({ data }) => {
        const stats = { ar: 0, en: 0 };
        data?.forEach(item => {
          if (item.language === 'ar') stats.ar++;
          else if (item.language === 'en') stats.en++;
        });
        return { data: stats };
      });

    // Average score
    const { data: scoreData } = await supabase
      .from('analysis_results')
      .select('score');

    const averageScore = scoreData && scoreData.length > 0
      ? scoreData.reduce((sum, item) => sum + (item.score || 0), 0) / scoreData.length
      : 0;

    // SnapWeb suitable count
    const { count: snapWebSuitable } = await supabase
      .from('analysis_results')
      .select('*', { count: 'exact', head: true })
      .eq('is_snapweb_suitable', true);

    // Recent analyses (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const { count: recentAnalyses } = await supabase
      .from('analysis_results')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', sevenDaysAgo.toISOString());

    res.json({
      success: true,
      data: {
        totalAnalyses: totalAnalyses || 0,
        languageStats: languageStats || { ar: 0, en: 0 },
        averageScore: Math.round(averageScore * 10) / 10,
        snapWebSuitable: snapWebSuitable || 0,
        recentAnalyses: recentAnalyses || 0
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

export default router;