import { body } from 'express-validator';
import mongoose from 'mongoose';
import User from '../models/User.model.js';
import { generateToken, generateRefreshToken } from '../utils/jwt.utils.js';
import ApiError from '../utils/apiError.js';
import apiResponse from '../utils/apiResponse.js';
import { redisSet, redisGet, redisDel } from '../config/redis.js';

// ─── Register ────────────────────────────────────────────────────────────────
export const register = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      throw new ApiError(
        'Database connection is not ready. Please verify your MongoDB connection string in backend/.env and ensure your IP is whitelisted on MongoDB Atlas (Network Access -> Add IP -> 0.0.0.0/0).',
        503
      );
    }

    const { username, email, password, displayName } = req.body;

    const existingUser = await User.findOne({
      $or: [
        { email: email.toLowerCase().trim() },
        { username: username.toLowerCase().trim() }
      ]
    });

    if (existingUser) {
      const isEmailMatch = existingUser.email.toLowerCase() === email.toLowerCase().trim();
      throw new ApiError(
        isEmailMatch ? 'Email is already registered. Please sign in instead.' : 'Username is already taken. Please choose another.',
        409
      );
    }

    const user = await User.create({
      username: username.toLowerCase().trim(),
      email: email.toLowerCase().trim(),
      password,
      displayName: displayName?.trim() || username.trim(),
    });

    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshTokens.push(refreshToken);
    await user.save({ validateBeforeSave: false });

    // Cache basic user data if Redis is active
    await redisSet(`user:${user._id}`, user.toPublicProfile(), 3600);

    return apiResponse(res, 201, 'Account created successfully', {
      user: user.toPublicProfile(),
      token,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

// ─── Login ───────────────────────────────────────────────────────────────────
export const login = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      throw new ApiError(
        'Database connection is not ready. Please verify your MongoDB connection string in backend/.env and ensure your IP is whitelisted on MongoDB Atlas.',
        503
      );
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password +refreshTokens');
    if (!user || !(await user.comparePassword(password))) {
      throw new ApiError('Invalid email or password.', 401);
    }

    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshTokens.push(refreshToken);
    user.status = 'online';
    user.lastSeen = new Date();
    await user.save({ validateBeforeSave: false });

    await redisSet(`user:${user._id}`, user.toPublicProfile(), 3600);

    return apiResponse(res, 200, 'Logged in successfully', {
      user: user.toPublicProfile(),
      token,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

// ─── Demo Guest Login ────────────────────────────────────────────────────────
export const demoLogin = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      // Mock demo user session if DB is not currently connected
      const mockId = new mongoose.Types.ObjectId();
      const mockUser = {
        _id: mockId,
        username: 'alex_linear',
        email: 'alex@chatsphere.io',
        displayName: 'Alex Rivers',
        avatar: { url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' },
        bio: 'Staff Product Designer & ChatSphere Explorer',
        status: 'online',
        statusMessage: 'Designing the future of communication 🚀',
        lastSeen: new Date(),
        createdAt: new Date(),
      };
      const token = generateToken(mockId);
      const refreshToken = generateRefreshToken(mockId);
      return apiResponse(res, 200, 'Logged in as Demo Guest', {
        user: mockUser,
        token,
        refreshToken,
        isDemoSession: true,
      });
    }

    // DB is connected: find or create demo user
    let user = await User.findOne({ username: 'alex_linear' }).select('+refreshTokens');
    if (!user) {
      user = await User.create({
        username: 'alex_linear',
        email: 'alex@chatsphere.io',
        password: 'DemoUser123!Secure',
        displayName: 'Alex Rivers',
        bio: 'Staff Product Designer & ChatSphere Explorer',
        avatar: { url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' },
        status: 'online',
        statusMessage: 'Designing the future of communication 🚀',
      });
    }

    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshTokens.push(refreshToken);
    user.status = 'online';
    user.lastSeen = new Date();
    await user.save({ validateBeforeSave: false });

    return apiResponse(res, 200, 'Logged in as Demo Guest', {
      user: user.toPublicProfile(),
      token,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

// ─── Logout ──────────────────────────────────────────────────────────────────
export const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const user = await User.findById(req.user._id).select('+refreshTokens');
    if (user) {
      user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);
      user.status = 'offline';
      user.lastSeen = new Date();
      await user.save({ validateBeforeSave: false });
      await redisDel(`user:${user._id}`);
    }
    return apiResponse(res, 200, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};

// ─── Refresh Token ────────────────────────────────────────────────────────────
export const refreshAccessToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) throw new ApiError('Refresh token required.', 400);

    const { verifyToken } = await import('../utils/jwt.utils.js');
    const decoded = verifyToken(refreshToken);

    const user = await User.findById(decoded.id).select('+refreshTokens');
    if (!user || !user.refreshTokens.includes(refreshToken)) {
      throw new ApiError('Invalid refresh token.', 401);
    }

    const newToken = generateToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);

    user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);
    user.refreshTokens.push(newRefreshToken);
    await user.save({ validateBeforeSave: false });

    return apiResponse(res, 200, 'Token refreshed', { token: newToken, refreshToken: newRefreshToken });
  } catch (err) {
    next(err);
  }
};

// ─── Get current user ────────────────────────────────────────────────────────
export const getMe = async (req, res, next) => {
  try {
    return apiResponse(res, 200, 'User fetched', { user: req.user.toPublicProfile() });
  } catch (err) {
    next(err);
  }
};

// ─── Validators ──────────────────────────────────────────────────────────────
export const registerValidators = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores (no spaces or special symbols)'),
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email address'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
];

export const loginValidators = [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email address'),
  body('password').notEmpty().withMessage('Password is required'),
];
