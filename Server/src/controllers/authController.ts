import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/token';
import { BadRequestError, UnauthorizedError } from '../utils/errors';
import { asyncHandler } from '../utils/asyncHandler';
import { getCookieValue } from '../utils/cookieHelper';

const sendTokenResponse = (user: any, statusCode: number, res: Response, message: string) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // Set httpOnly cookie for secure refresh token storage
  const isProduction = process.env.NODE_ENV === 'production';
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  });

  res.status(statusCode).json({
    success: true,
    message,
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
      accessToken,
    },
  });
};

export const register = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { name, email, password, role } = req.body;

  // 1. Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new BadRequestError('Email is already registered'));
  }

  // 2. Create the user
  const user = await User.create({
    name,
    email,
    password,
    role: role || 'Sales', // Default is Sales user
  });

  sendTokenResponse(user, 201, res, 'User registered successfully');
});

export const login = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { email, password } = req.body;

  // 1. Find user and explicitly select password field
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    return next(new UnauthorizedError('Invalid credentials'));
  }

  // 2. Check password
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return next(new UnauthorizedError('Invalid credentials'));
  }

  sendTokenResponse(user, 200, res, 'Login successful');
});

export const refresh = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const refreshToken = getCookieValue(req, 'refreshToken');

  if (!refreshToken) {
    return next(new UnauthorizedError('No refresh token provided'));
  }

  try {
    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Find the user
    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new UnauthorizedError('Invalid refresh session'));
    }

    sendTokenResponse(user, 200, res, 'Token refreshed successfully');
  } catch (err) {
    return next(new UnauthorizedError('Invalid or expired refresh token'));
  }
});

export const logout = asyncHandler(async (_req: Request, res: Response, _next: NextFunction) => {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

export const getMe = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new UnauthorizedError('Not authenticated'));
  }

  res.status(200).json({
    success: true,
    message: 'User profile fetched successfully',
    data: {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        createdAt: req.user.createdAt,
      },
    },
  });
});
