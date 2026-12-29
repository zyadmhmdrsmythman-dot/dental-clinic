import dotenv from 'dotenv';
import { createClerkClient, verifyToken } from '@clerk/backend';
import User from '../models/User.js';
dotenv.config();

/**
 * Authorize admins through a verified Clerk session token + MongoDB User collection.
 * MongoDB is the primary source of truth for user profile data and admin permissions.
 */
export const requireClerkAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const secretKey = process.env.CLERK_SECRET_KEY;

    if (!token || !secretKey) {
      return res.status(401).json({
        success: false,
        message: 'يجب تسجيل الدخول للحساب المعتمد للوصول إلى لوحة الإدارة',
      });
    }

    const payload = await verifyToken(token, { secretKey });
    if (!payload?.sub) {
      return res.status(401).json({
        success: false,
        message: 'جلسة الحساب غير صالحة',
      });
    }

    // 1. Check MongoDB first (primary source of truth)
    let dbUser = await User.findOne({ clerkUserId: payload.sub }).lean();
    const adminEmails = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);

    let clerkUser = null;
    if (!dbUser) {
      // First login fallback: fetch minimal identity from Clerk and store in MongoDB
      const clerkClient = createClerkClient({ secretKey });
      clerkUser = await clerkClient.users.getUser(payload.sub);
    }

    const email = (
      dbUser?.email ||
      clerkUser?.primaryEmailAddress?.emailAddress ||
      ''
    ).trim().toLowerCase();

    const isAdmin =
      dbUser?.isAdmin === true ||
      Boolean(email && adminEmails.includes(email)) ||
      clerkUser?.publicMetadata?.role === 'admin' ||
      clerkUser?.privateMetadata?.role === 'admin';

    if (!isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'هذا الحساب ليس لديه صلاحية إدارة العيادة',
      });
    }

    req.dbUser = dbUser;
    req.clerkUser = clerkUser || {
      id: dbUser.clerkUserId,
      fullName: dbUser.name || '',
      primaryEmailAddress: { emailAddress: dbUser.email || '' },
      publicMetadata: { role: dbUser.isAdmin ? 'admin' : 'user' },
    };
    return next();
  } catch (error) {
    console.error('Authorization error:', error.message);
    return res.status(401).json({
      success: false,
      message: 'تعذر التحقق من جلسة الحساب',
    });
  }
};

export const requireClerkSession = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const secretKey = process.env.CLERK_SECRET_KEY;
    if (!token || !secretKey) {
      return res.status(401).json({ success: false, message: 'يجب تسجيل الدخول أولاً' });
    }

    const payload = await verifyToken(token, { secretKey });
    if (!payload?.sub) {
      return res.status(401).json({ success: false, message: 'جلسة الحساب غير صالحة' });
    }
    const clerkClient = createClerkClient({ secretKey });
    req.clerkUser = await clerkClient.users.getUser(payload.sub);
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'تعذر التحقق من جلسة حساب Clerk',
    });
  }
};

/**
 * Middleware: Sanitize request parameters and inputs against NoSQL Injection
 */
export const sanitizeInput = (req, res, next) => {
  const sanitize = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    for (const key of Object.keys(obj)) {
      // Reject prototype pollution and MongoDB operator keys like $gt, $ne, $where
      if (key === '__proto__' || key === 'constructor' || key === 'prototype' || key.startsWith('$') || key.includes('.')) {
        delete obj[key];
        continue;
      }
      if (typeof obj[key] === 'object' && obj[key] !== null) {
        sanitize(obj[key]);
      } else if (typeof obj[key] === 'string') {
        // Strip null bytes and dangerous control characters
        obj[key] = obj[key].replace(/\0/g, '').trim();
      }
    }
  };

  if (req.body) sanitize(req.body);
  if (req.query) sanitize(req.query);
  if (req.params) sanitize(req.params);

  next();
};
