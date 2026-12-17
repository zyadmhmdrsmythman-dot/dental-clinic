import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import { createClerkClient } from '@clerk/backend';

const getAdminEmails = () =>
  (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

const isClerkAdmin = (clerkUser, email) =>
  clerkUser.publicMetadata?.role === 'admin' ||
  clerkUser.privateMetadata?.role === 'admin' ||
  getAdminEmails().includes(email);

export const syncUser = async (req, res, next) => {
  try {
    const clerkUser = req.clerkUser;
    const safeName = (clerkUser.fullName || '').trim().slice(0, 120);
    const safeEmail = (clerkUser.primaryEmailAddress?.emailAddress || '').trim().toLowerCase().slice(0, 254);
    const safeImageUrl = (clerkUser.imageUrl || '').trim().slice(0, 2048);
    const isAdmin = isClerkAdmin(clerkUser, safeEmail);

    const user = await User.findOneAndUpdate(
      { clerkUserId: clerkUser.id.trim().slice(0, 255) },
      {
        $set: {
          name: safeName,
          email: safeEmail,
          imageUrl: safeImageUrl,
          lastLoginAt: new Date(),
          isAdmin,
        },
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({
      success: true,
      message: 'تم حفظ بيانات الحساب',
      user: {
        _id: user._id,
        clerkUserId: user.clerkUserId,
        name: user.name,
        email: user.email,
        imageUrl: user.imageUrl,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const syncAllClerkUsers = async (req, res, next) => {
  try {
    const secretKey = process.env.CLERK_SECRET_KEY;
    if (!secretKey) {
      return res.status(503).json({
        success: false,
        message: 'مفتاح Clerk السري غير مضبوط',
      });
    }

    const clerkClient = createClerkClient({ secretKey });
    let startingAfter;
    let synced = 0;
    let totalCount = 0;
    const syncedIds = new Set();

    do {
      const response = await clerkClient.users.getUserList({
        limit: 500,
        ...(startingAfter && { startingAfter }),
      });
      totalCount = response.totalCount || totalCount;

      for (const clerkUser of response.data) {
        const email = typeof clerkUser.primaryEmailAddress?.emailAddress === 'string'
          ? clerkUser.primaryEmailAddress.emailAddress.trim().toLowerCase().slice(0, 254)
          : '';

        await User.findOneAndUpdate(
          { clerkUserId: clerkUser.id },
          {
            $set: {
              name: (clerkUser.fullName || '').trim().slice(0, 120),
              email,
              imageUrl: (clerkUser.imageUrl || '').trim().slice(0, 2048),
              lastLoginAt: clerkUser.lastSignInAt
                ? new Date(clerkUser.lastSignInAt)
                : new Date(),
              isAdmin: isClerkAdmin(clerkUser, email),
            },
          },
          { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
        );
        synced += 1;
        syncedIds.add(clerkUser.id);
      }

      startingAfter = response.data.length > 0
        ? response.data[response.data.length - 1].id
        : undefined;
    } while (startingAfter && synced < totalCount);

    if (syncedIds.size > 0) {
      await User.updateMany(
        { clerkUserId: { $nin: [...syncedIds] } },
        { $set: { isAdmin: false } }
      );
    }

    return res.status(200).json({
      success: true,
      message: 'تمت مزامنة حسابات Clerk',
      synced,
      totalCount,
    });
  } catch (error) {
    next(error);
  }
};

export const setUserAdmin = async (req, res, next) => {
  try {
    const { clerkUserId } = req.params;
    const { isAdmin } = req.body;

    if (!clerkUserId || !/^[a-zA-Z0-9_-]{5,128}$/.test(clerkUserId) || typeof isAdmin !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'معرف المستخدم وحالة الصلاحية مطلوبان',
      });
    }

    if (clerkUserId === req.clerkUser.id && !isAdmin) {
      return res.status(400).json({
        success: false,
        message: 'لا يمكن إزالة صلاحية الأدمن من الحساب الحالي',
      });
    }

    const secretKey = process.env.CLERK_SECRET_KEY;
    if (!secretKey) {
      return res.status(503).json({ success: false, message: 'مفتاح Clerk السري غير مضبوط' });
    }

    const clerkClient = createClerkClient({ secretKey });
    await clerkClient.users.updateUserMetadata(clerkUserId, {
      publicMetadata: { role: isAdmin ? 'admin' : 'user' },
    });

    const updatedUser = await User.findOneAndUpdate(
      { clerkUserId },
      { $set: { isAdmin } },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود في قاعدة بيانات الموقع',
      });
    }

    return res.status(200).json({
      success: true,
      message: isAdmin ? 'تم تعيين المستخدم كمسؤول' : 'تم إزالة صلاحية المسؤول',
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteRegisteredUser = async (req, res, next) => {
  try {
    const { clerkUserId } = req.params;
    if (!clerkUserId || !/^[a-zA-Z0-9_-]{5,128}$/.test(clerkUserId)) {
      return res.status(400).json({ success: false, message: 'معرف المستخدم غير صالح' });
    }
    if (clerkUserId === req.clerkUser.id) {
      return res.status(400).json({
        success: false,
        message: 'لا يمكن حذف الحساب الإداري الحالي',
      });
    }

    const localUser = await User.findOne({ clerkUserId });
    if (!localUser) {
      return res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود',
      });
    }

    const secretKey = process.env.CLERK_SECRET_KEY;
    if (!secretKey) {
      return res.status(503).json({ success: false, message: 'مفتاح Clerk السري غير مضبوط' });
    }

    const clerkClient = createClerkClient({ secretKey });
    await clerkClient.users.deleteUser(clerkUserId);

    await Promise.all([
      User.deleteOne({ clerkUserId }),
      Appointment.deleteMany({
        $or: [
          { clerkUserId },
          ...(localUser.email ? [{ userEmail: localUser.email }] : []),
        ],
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: 'تم حذف حساب المستخدم ومواعيده',
    });
  } catch (error) {
    next(error);
  }
};

export const getRegisteredUsers = async (req, res, next) => {
  try {
    const search = typeof req.query.search === 'string'
      ? req.query.search.trim().slice(0, 100)
      : '';
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const filter = escapedSearch
      ? {
          $or: [
            { name: { $regex: escapedSearch, $options: 'i' } },
            { email: { $regex: escapedSearch, $options: 'i' } },
            { clerkUserId: { $regex: escapedSearch, $options: 'i' } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      User.find(filter)
        .sort({ lastLoginAt: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};
