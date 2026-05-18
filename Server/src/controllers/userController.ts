import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { asyncHandler } from '../utils/asyncHandler';

export const getAllUsers = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new ForbiddenError('User not identified'));
  }

  // Fetch all users, excluding passwords
  const users = await User.find({}).select('-password').sort({ name: 1 });

  res.status(200).json({
    success: true,
    message: 'Users fetched successfully',
    data: users,
  });
});

export const updateUserRole = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'Admin') {
    return next(new ForbiddenError('Only administrators can update user roles'));
  }

  const { role } = req.body;
  if (!role || (role !== 'Admin' && role !== 'Sales')) {
    return next(new NotFoundError('Invalid role specified. Must be Admin or Sales.'));
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    return next(new NotFoundError('User not found'));
  }

  res.status(200).json({
    success: true,
    message: 'User role updated successfully',
    data: user,
  });
});
