import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/token';
import { User } from '../models/User';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';
import { asyncHandler } from '../utils/asyncHandler';

export const protect = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  let token: string | undefined;

  // 1. Get the token from Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new UnauthorizedError('Not authenticated. Please log in.'));
  }

  try {
    // 2. Verify token
    const decoded = verifyAccessToken(token);

    // 3. Check if user still exists
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return next(new UnauthorizedError('The user belonging to this token no longer exists.'));
    }

    // 4. Grant access to protected route and save user to req
    req.user = currentUser;
    next();
  } catch (error) {
    return next(new UnauthorizedError('Invalid token. Please log in again.'));
  }
});

export const restrictTo = (...roles: ('Admin' | 'Sales')[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError('User not logged in.'));
    }

    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError('You do not have permission to perform this action.'));
    }

    next();
  };
};
