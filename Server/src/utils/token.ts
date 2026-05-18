import jwt from 'jsonwebtoken';
import { IUser } from '../models/User';

export interface TokenPayload {
  id: string;
  email: string;
  role: 'Admin' | 'Sales';
}

export const generateAccessToken = (user: IUser): string => {
  const payload: TokenPayload = {
    id: String(user._id),
    email: user.email,
    role: user.role,
  };
  
  return jwt.sign(
    payload,
    process.env.JWT_SECRET || 'supersecretjwtkey12345!',
    { expiresIn: '15m' } // Short-lived access token
  );
};

export const generateRefreshToken = (user: IUser): string => {
  const payload: TokenPayload = {
    id: String(user._id),
    email: user.email,
    role: user.role,
  };

  return jwt.sign(
    payload,
    process.env.JWT_REFRESH_SECRET || 'supersecretjwtrefreshkey67890!',
    { expiresIn: '7d' } // Long-lived refresh token
  );
};

export const verifyAccessToken = (token: string): TokenPayload => {
  return jwt.verify(
    token,
    process.env.JWT_SECRET || 'supersecretjwtkey12345!'
  ) as TokenPayload;
};

export const verifyRefreshToken = (token: string): TokenPayload => {
  return jwt.verify(
    token,
    process.env.JWT_REFRESH_SECRET || 'supersecretjwtrefreshkey67890!'
  ) as TokenPayload;
};
