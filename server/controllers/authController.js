import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Activity from '../models/Activity.js';
import User from '../models/User.js';

const COOKIE_NAME = 'auth_token';
const TOKEN_LIFETIME_MS = 60 * 60 * 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: TOKEN_LIFETIME_MS,
  };
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    status: user.status,
    loginCount: user.loginCount,
    lastLoginAt: user.lastLoginAt,
  };
}

function validPassword(password) {
  return typeof password === 'string' &&
    password.length >= 8 &&
    Buffer.byteLength(password, 'utf8') <= 72;
}

function validateCredentials({ name, email, password, confirmPassword }) {
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
    return 'Name must be between 2 and 100 characters.';
  }
  if (typeof email !== 'string' || email.length > 254 || !EMAIL_PATTERN.test(email.trim())) {
    return 'Enter a valid email address.';
  }
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    return 'Password must be at least 8 characters and no more than 72 bytes.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return null;
}

export async function register(req, res, next) {
  const { name, email, password, confirmPassword } = req.body ?? {};
  const validationError = validateCredentials({ name, email, password, confirmPassword });

  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.exists({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });
    await Activity.create({
      userId: user._id,
      email: user.email,
      type: 'account_created',
    });

    return res.status(201).json({ message: 'Account created successfully. Please log in.' });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    return next(error);
  }
}

export async function login(req, res, next) {
  const { email, password } = req.body ?? {};
  if (
    typeof email !== 'string' ||
    !EMAIL_PATTERN.test(email.trim()) ||
    typeof password !== 'string' ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    return res.status(400).json({ message: 'Enter a valid email address and password.' });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password)) || user.status !== 'active') {
      await Activity.create({
        userId: user?._id ?? null,
        email: normalizedEmail,
        type: 'login_failed',
      });
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }

    const now = new Date();
    user.loginCount += 1;
    user.lastLoginAt = now;
    await user.save();
    await Activity.create({
      userId: user._id,
      email: user.email,
      type: 'login_success',
    });

    const token = jwt.sign({ tokenVersion: user.tokenVersion }, process.env.JWT_SECRET, {
      subject: user._id.toString(),
      expiresIn: '1h',
    });
    res.cookie(COOKIE_NAME, token, cookieOptions());
    return res.json({
      user: publicUser(user),
      tokenExpiresAt: new Date(Date.now() + TOKEN_LIFETIME_MS),
    });
  } catch (error) {
    return next(error);
  }
}

export function me(req, res) {
  return res.json({
    user: publicUser(req.user),
    tokenExpiresAt: req.authTokenExpiresAt,
  });
}

export async function updateProfile(req, res, next) {
  const { name } = req.body ?? {};
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
    return res.status(400).json({ message: 'Name must be between 2 and 100 characters.' });
  }

  try {
    req.user.name = name.trim();
    await req.user.save();
    await Activity.create({
      userId: req.user._id,
      email: req.user.email,
      type: 'profile_updated',
    });
    return res.json({ user: publicUser(req.user) });
  } catch (error) {
    return next(error);
  }
}

export function securityStatus(req, res) {
  return res.json({
    authenticated: true,
    tokenExpiresAt: req.authTokenExpiresAt,
    passwordProtected: true,
    passwordHashing: 'bcrypt',
    lastLoginAt: req.user.lastLoginAt,
    accountStatus: req.user.status,
  });
}

export async function changePassword(req, res, next) {
  const { currentPassword, newPassword, confirmPassword } = req.body ?? {};
  if (!validPassword(currentPassword) || !validPassword(newPassword)) {
    return res.status(400).json({ message: 'Passwords must be at least 8 characters and no more than 72 bytes.' });
  }
  if (newPassword !== confirmPassword) {
    return res.status(400).json({ message: 'Passwords do not match.' });
  }

  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }
    if (await bcrypt.compare(newPassword, user.password)) {
      return res.status(400).json({ message: 'Choose a password different from your current one.' });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.tokenVersion += 1;
    await user.save();
    await Activity.create({
      userId: user._id,
      email: user.email,
      type: 'password_changed',
    });

    const tokenExpiresAt = new Date(Date.now() + TOKEN_LIFETIME_MS);
    const token = jwt.sign({ tokenVersion: user.tokenVersion }, process.env.JWT_SECRET, {
      subject: user._id.toString(),
      expiresIn: '1h',
    });
    res.cookie(COOKIE_NAME, token, cookieOptions());
    return res.json({ message: 'Password changed successfully.', tokenExpiresAt });
  } catch (error) {
    return next(error);
  }
}

export async function activityHistory(req, res, next) {
  try {
    const activity = await Activity.find({
      $or: [
        { userId: req.user._id },
        { type: 'login_failed', email: req.user.email },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return res.json({ activity });
  } catch (error) {
    return next(error);
  }
}

export async function logout(req, res, next) {
  const { maxAge, ...clearOptions } = cookieOptions();
  res.clearCookie(COOKIE_NAME, clearOptions);

  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (token) {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (typeof payload === 'object' && typeof payload.sub === 'string') {
        const user = await User.findById(payload.sub).select('email tokenVersion');
        if (user && user.tokenVersion === payload.tokenVersion) {
          await Activity.create({
            userId: user._id,
            email: user.email,
            type: 'logout',
          });
        }
      }
    }
    return res.json({ message: 'Logged out successfully.' });
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError || error instanceof jwt.JsonWebTokenError) {
      return res.json({ message: 'Logged out successfully.' });
    }
    return next(error);
  }
}
