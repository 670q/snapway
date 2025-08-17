/**
 * Settings API routes
 * Handle admin settings management
 */
import { Router, type Request, type Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { supabaseConfig } from '../../supabase/config.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = Router();
const supabase = createClient(supabaseConfig.url, supabaseConfig.serviceRoleKey);

interface AuthRequest extends Request {
  admin?: {
    id: string;
    email: string;
  };
}

/**
 * Check API Key Status (Public endpoint)
 * GET /api/settings/api-key-status
 */
router.get('/api-key-status', async (req: Request, res: Response): Promise<void> => {
  try {
    const { data: apiKeySetting } = await supabase
      .from('settings')
      .select('value')
      .eq('key', 'openrouter_api_key')
      .single();

    const hasApiKey = apiKeySetting?.value && apiKeySetting.value.trim() !== '';

    res.json({
      success: true,
      data: {
        hasApiKey,
        configured: hasApiKey
      }
    });
  } catch (error) {
    console.error('Check API key status error:', error);
    res.json({
      success: true,
      data: {
        hasApiKey: false,
        configured: false
      }
    });
  }
});

/**
 * Get All Settings
 * GET /api/settings
 */
router.get('/', authenticateAdmin, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { data: settings, error } = await supabase
      .from('settings')
      .select('key, value, description')
      .order('key');

    if (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch settings'
      });
      return;
    }

    // Don't expose sensitive values in the response
    const sanitizedSettings = settings?.map(setting => ({
      ...setting,
      value: setting.key.includes('key') || setting.key.includes('secret') 
        ? setting.value ? '***CONFIGURED***' : ''
        : setting.value
    }));

    res.json({
      success: true,
      data: sanitizedSettings || []
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Update Setting
 * PUT /api/settings/:key
 */
router.put('/:key', authenticateAdmin, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { key } = req.params;
    const { value } = req.body;

    if (!key) {
      res.status(400).json({
        success: false,
        error: 'Setting key is required'
      });
      return;
    }

    if (value === undefined || value === null) {
      res.status(400).json({
        success: false,
        error: 'Setting value is required'
      });
      return;
    }

    // Validate specific settings
    if (key === 'ai_model' && !value.includes('/')) {
      res.status(400).json({
        success: false,
        error: 'AI model must be in format "provider/model"'
      });
      return;
    }

    if (key === 'openrouter_api_key' && !value.startsWith('sk-')) {
      res.status(400).json({
        success: false,
        error: 'OpenRouter API key must start with "sk-"'
      });
      return;
    }

    // Update or insert setting
    const { error } = await supabase
      .from('settings')
      .upsert({
        key,
        value: String(value),
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'key'
      });

    if (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to update setting'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Setting updated successfully'
    });
  } catch (error) {
    console.error('Update setting error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Test OpenRouter API Key
 * POST /api/settings/test-openrouter
 */
router.post('/test-openrouter', authenticateAdmin, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { apiKey } = req.body;

    if (!apiKey) {
      res.status(400).json({
        success: false,
        error: 'API key is required'
      });
      return;
    }

    // Test the API key with a simple request
    const axios = (await import('axios')).default;
    
    try {
      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'openai/gpt-4o-mini',
          messages: [{ role: 'user', content: 'Hello' }],
          max_tokens: 10
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://snapway.app',
            'X-Title': 'SnapWay - API Test'
          },
          timeout: 10000
        }
      );

      if (response.status === 200) {
        res.json({
          success: true,
          message: 'API key is valid and working'
        });
      } else {
        res.status(400).json({
          success: false,
          error: 'API key test failed'
        });
      }
    } catch (apiError: any) {
      if (apiError.response?.status === 401) {
        res.status(400).json({
          success: false,
          error: 'Invalid API key'
        });
      } else if (apiError.response?.status === 429) {
        res.status(400).json({
          success: false,
          error: 'API key rate limit exceeded'
        });
      } else {
        res.status(400).json({
          success: false,
          error: 'API key test failed: ' + (apiError.response?.data?.error?.message || apiError.message)
        });
      }
    }
  } catch (error) {
    console.error('Test API key error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Get Available AI Models
 * GET /api/settings/models
 */
router.get('/models', authenticateAdmin, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Get current API key
    const { data: apiKeySetting } = await supabase
      .from('settings')
      .select('value')
      .eq('key', 'openrouter_api_key')
      .single();

    if (!apiKeySetting?.value) {
      res.status(400).json({
        success: false,
        error: 'OpenRouter API key not configured'
      });
      return;
    }

    // Fetch available models from OpenRouter
    const axios = (await import('axios')).default;
    
    try {
      const response = await axios.get('https://openrouter.ai/api/v1/models', {
        headers: {
          'Authorization': `Bearer ${apiKeySetting.value}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });

      const models = response.data.data
        .map((model: any) => {
          const provider = model.id.split('/')[0] || 'unknown';
          const isFree = model.pricing?.prompt === '0' || model.pricing?.completion === '0' || model.id.includes('free');
          
          return {
            id: model.id,
            name: model.name || model.id,
            description: model.description || '',
            pricing: model.pricing,
            context_length: model.context_length,
            provider: provider,
            providerName: getProviderName(provider),
            isFree: isFree,
            type: isFree ? 'free' : 'paid',
            promptPrice: model.pricing?.prompt || '0',
            completionPrice: model.pricing?.completion || '0'
          };
        })
        .sort((a: any, b: any) => {
          // Sort by provider first, then by name
          if (a.provider !== b.provider) {
            return a.providerName.localeCompare(b.providerName);
          }
          return a.name.localeCompare(b.name);
        });

      res.json({
        success: true,
        data: models
      });
    } catch (apiError: any) {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch models: ' + (apiError.response?.data?.error?.message || apiError.message)
      });
    }
  } catch (error) {
    console.error('Get models error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Helper function to get provider display name
 */
function getProviderName(provider: string): string {
  const providerNames: Record<string, string> = {
    'openai': 'OpenAI',
    'anthropic': 'Anthropic',
    'google': 'Google',
    'meta-llama': 'Meta',
    'mistralai': 'Mistral AI',
    'cohere': 'Cohere',
    'perplexity': 'Perplexity',
    'openrouter': 'OpenRouter',
    'huggingface': 'Hugging Face',
    'together': 'Together AI',
    'fireworks': 'Fireworks AI'
  };
  
  return providerNames[provider] || provider.charAt(0).toUpperCase() + provider.slice(1);
}

/**
 * Reset Setting to Default
 * DELETE /api/settings/:key
 */
router.delete('/:key', authenticateAdmin, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { key } = req.params;

    if (!key) {
      res.status(400).json({
        success: false,
        error: 'Setting key is required'
      });
      return;
    }

    // Define default values
    const defaults: Record<string, string> = {
      'ai_model': 'openai/gpt-4o-mini',
      'openrouter_api_key': '',
      'snapweb_integration_url': 'https://snapweb.app/build'
    };

    if (!(key in defaults)) {
      res.status(400).json({
        success: false,
        error: 'Cannot reset this setting'
      });
      return;
    }

    const { error } = await supabase
      .from('settings')
      .update({
        value: defaults[key],
        updated_at: new Date().toISOString()
      })
      .eq('key', key);

    if (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to reset setting'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Setting reset to default value'
    });
  } catch (error) {
    console.error('Reset setting error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

export default router;