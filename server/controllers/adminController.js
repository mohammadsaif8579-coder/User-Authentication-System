import mongoose from 'mongoose';
import Activity from '../models/Activity.js';
import User from '../models/User.js';

function safeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
    loginCount: user.loginCount,
  };
}

export async function getAdminDashboard(req, res, next) {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);
    sevenDaysAgo.setUTCHours(0, 0, 0, 0);
    const [totalUsers, loginTotals, dailyLogins] = await Promise.all([
      User.countDocuments(),
      User.aggregate([{ $group: { _id: null, total: { $sum: '$loginCount' } } }]),
      Activity.aggregate([
        { $match: { type: 'login_success', createdAt: { $gte: sevenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'UTC' } },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);
    const loginMap = new Map(dailyLogins.map(({ _id, count }) => [_id, count]));
    const loginTrend = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(sevenDaysAgo);
      date.setUTCDate(date.getUTCDate() + index);
      const day = date.toISOString().slice(0, 10);
      return { date: day, count: loginMap.get(day) ?? 0 };
    });

    return res.json({
      message: 'Welcome to the admin dashboard.',
      user: safeUser(req.user),
      stats: {
        totalUsers,
        totalLogins: loginTotals[0]?.total ?? 0,
        loginTrend,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function listUsers(req, res, next) {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
  const filter = search
    ? { email: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }
    : {};

  try {
    const [users, totalUsers] = await Promise.all([
      User.find(filter)
        .select('name email role status createdAt lastLoginAt loginCount')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);
    return res.json({
      users: users.map(safeUser),
      totalUsers,
      page,
      pages: Math.ceil(totalUsers / limit),
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateUserRole(req, res, next) {
  const { id } = req.params;
  const { role } = req.body ?? {};
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid user ID.' });
  }
  if (!['admin', 'user'].includes(role)) {
    return res.status(400).json({ message: 'Role must be admin or user.' });
  }
  if (id === req.user._id.toString()) {
    return res.status(400).json({ message: 'You cannot change your own administrator role.' });
  }

  try {
    const target = await User.findById(id).select('email role');
    if (!target) {
      return res.status(404).json({ message: 'User not found.' });
    }
    if (target.role === 'admin' && role === 'user') {
      const activeAdmins = await User.countDocuments({ role: 'admin', status: 'active' });
      if (activeAdmins <= 1) {
        return res.status(409).json({ message: 'The last active administrator cannot be demoted.' });
      }
    }

    target.role = role;
    await target.save();
    await Activity.create({
      userId: req.user._id,
      email: req.user.email,
      type: 'role_changed',
      targetUserId: target._id,
      targetEmail: target.email,
      metadata: { role },
    });
    return res.json({ message: 'User role updated.', user: safeUser(target) });
  } catch (error) {
    return next(error);
  }
}

export async function deleteUser(req, res, next) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid user ID.' });
  }
  if (id === req.user._id.toString()) {
    return res.status(400).json({ message: 'You cannot delete your own account from the admin panel.' });
  }

  try {
    const target = await User.findById(id).select('email role');
    if (!target) {
      return res.status(404).json({ message: 'User not found.' });
    }
    if (target.role === 'admin') {
      const activeAdmins = await User.countDocuments({ role: 'admin', status: 'active' });
      if (activeAdmins <= 1) {
        return res.status(409).json({ message: 'The last active administrator cannot be deleted.' });
      }
    }

    await Activity.create({
      userId: req.user._id,
      email: req.user.email,
      type: 'user_deleted',
      targetUserId: target._id,
      targetEmail: target.email,
    });
    await User.findByIdAndDelete(target._id);
    return res.json({ message: `Deleted ${target.email}.` });
  } catch (error) {
    return next(error);
  }
}

export async function listAdminActivity(req, res, next) {
  const limit = Math.min(200, Math.max(1, Number.parseInt(req.query.limit, 10) || 100));
  try {
    const activity = await Activity.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    return res.json({ activity });
  } catch (error) {
    return next(error);
  }
}
