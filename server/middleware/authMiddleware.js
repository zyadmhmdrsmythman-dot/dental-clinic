import dotenv from 'dotenv';
import { createClerkClient, verifyToken } from '@clerk/backend';
dotenv.config();

/**
 * Authorize admins through a verified Clerk session token.
 * Client-side role or email checks are never trusted for protected API access.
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

    const clerkClient = createClerkClient({ secretKey });
    const clerkUser = await clerkClient.users.getUser(payload.sub);
    const email = typeof clerkUser.primaryEmailAddress?.emailAddress === 'string'
      ? clerkUser.primaryEmailAddress.emailAddress.trim().toLowerCase()
      : '';
    const adminEmails = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    const isAdmin =
      clerkUser.publicMetadata?.role === 'admin' ||
      clerkUser.privateMetadata?.role === 'admin' ||
      Boolean(email && adminEmails.includes(email));

    if (!isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'هذا الحساب ليس لديه صلاحية إدارة العيادة',
      });
    }

    req.clerkUser = clerkUser;
    return next();
  } catch (error) {
    console.error('Clerk authorization error:', error.message);
    return res.status(401).json({
      success: false,
      message: 'تعذر التحقق من جلسة حساب Clerk',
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
