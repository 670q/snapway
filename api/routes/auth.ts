/**
 * Admin authentication API routes
 * Handle admin login, token management, etc.
 */
import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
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
 * Admin Login
 * POST /api/auth/login
 */
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    console.log('🔐 SERVER: بدء عملية تسجيل الدخول');
    const { email, password } = req.body;
    
    console.log('📧 SERVER: الإيميل المستلم:', email);
    console.log('🔑 SERVER: كلمة المرور:', password ? 'موجودة' : 'فارغة');
    console.log('📊 SERVER: بيانات الطلب الكاملة:', req.body);

    if (!email || !password) {
      console.log('❌ SERVER: بيانات ناقصة - الإيميل أو كلمة المرور فارغة');
      res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
      return;
    }

    console.log('🔍 SERVER: البحث عن المدير في قاعدة البيانات...');
    
    // First, let's check if there are any admins in the table
    const { data: allAdmins, error: countError } = await supabase
      .from('admins')
      .select('email');
    
    console.log('📊 SERVER: عدد المديرين في قاعدة البيانات:', allAdmins?.length || 0);
    console.log('📋 SERVER: قائمة المديرين:', allAdmins?.map(a => a.email) || []);
    
    // Find admin by email
    const { data: admin, error } = await supabase
      .from('admins')
      .select('*')
      .eq('email', email)
      .single();

    console.log('📊 SERVER: نتيجة البحث في قاعدة البيانات:');
    console.log('✅ SERVER: المدير موجود:', !!admin);
    console.log('❌ SERVER: خطأ في قاعدة البيانات:', error);
    if (admin) {
      console.log('👤 SERVER: بيانات المدير:', {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        username: admin.username,
        hasPassword: !!admin.password_hash,
        passwordLength: admin.password_hash?.length || 0
      });
    }

    if (error || !admin) {
      console.log('❌ SERVER: المدير غير موجود أو خطأ في قاعدة البيانات');
      res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
      return;
    }

    console.log('🔐 SERVER: التحقق من كلمة المرور...');
    // Verify password
    const isValidPassword = await bcrypt.compare(password, admin.password_hash);
    console.log('✅ SERVER: كلمة المرور صحيحة:', isValidPassword);
    
    if (!isValidPassword) {
      console.log('❌ SERVER: كلمة المرور غير صحيحة');
      res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
      return;
    }

    console.log('🎫 SERVER: إنشاء الرمز المميز...');
    // Generate JWT token
    const token = jwt.sign(
      { adminId: admin.id, email: admin.email },
      process.env.JWT_SECRET || 'snapway-secret',
      { expiresIn: '24h' }
    );
    console.log('✅ SERVER: تم إنشاء الرمز المميز بنجاح');

    console.log('📅 SERVER: تحديث تاريخ آخر تسجيل دخول...');
    // Update last login
    await supabase
      .from('admins')
      .update({ last_login: new Date().toISOString() })
      .eq('id', admin.id);
    console.log('✅ SERVER: تم تحديث تاريخ آخر تسجيل دخول');

    const responseData = {
      success: true,
      data: {
        token,
        admin: {
          id: admin.id,
          email: admin.email,
          name: admin.name
        }
      }
    };
    
    console.log('📤 SERVER: إرسال الاستجابة الناجحة:', responseData);
    res.json(responseData);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Get Admin Profile
 * GET /api/auth/profile
 */
router.get('/profile', authenticateAdmin, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { data: admin, error } = await supabase
      .from('admins')
      .select('id, email, name, created_at, last_login')
      .eq('id', req.admin!.id)
      .single();

    if (error || !admin) {
      res.status(404).json({
        success: false,
        error: 'Admin not found'
      });
      return;
    }

    res.json({
      success: true,
      data: admin
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Change Password
 * POST /api/auth/change-password
 */
router.post('/change-password', authenticateAdmin, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res.status(400).json({
        success: false,
        error: 'Current password and new password are required'
      });
      return;
    }

    if (newPassword.length < 6) {
      res.status(400).json({
        success: false,
        error: 'New password must be at least 6 characters long'
      });
      return;
    }

    // Get current admin data
    const { data: admin, error } = await supabase
      .from('admins')
      .select('password_hash')
      .eq('id', req.admin!.id)
      .single();

    if (error || !admin) {
      res.status(404).json({
        success: false,
        error: 'Admin not found'
      });
      return;
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, admin.password_hash);
    if (!isValidPassword) {
      res.status(401).json({
        success: false,
        error: 'Current password is incorrect'
      });
      return;
    }

    // Hash new password
    const saltRounds = 10;
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    const { error: updateError } = await supabase
      .from('admins')
      .update({ password_hash: newPasswordHash })
      .eq('id', req.admin!.id);

    if (updateError) {
      res.status(500).json({
        success: false,
        error: 'Failed to update password'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

export default router;