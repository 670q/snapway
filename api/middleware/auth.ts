import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { createClient } from '@supabase/supabase-js';
import { supabaseConfig } from '../../supabase/config.js';

const supabase = createClient(supabaseConfig.url, supabaseConfig.serviceRoleKey);

interface AuthRequest extends Request {
  admin?: {
    id: string;
    email: string;
  };
}

export const authenticateAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      res.status(401).json({
        success: false,
        error: 'Access token is required'
      });
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'snapway-secret') as any;
    
    // Verify admin exists in database
    const { data: admin, error } = await supabase
      .from('admins')
      .select('id, email')
      .eq('id', decoded.adminId)
      .single();

    if (error || !admin) {
      res.status(401).json({
        success: false,
        error: 'Invalid token'
      });
      return;
    }

    req.admin = admin;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      error: 'Invalid token'
    });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'snapway-secret') as any;
      
      const { data: admin } = await supabase
        .from('admins')
        .select('id, email')
        .eq('id', decoded.adminId)
        .single();

      if (admin) {
        req.admin = admin;
      }
    }

    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};