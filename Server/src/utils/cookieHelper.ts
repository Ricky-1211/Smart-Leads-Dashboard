import { Request } from 'express';

/**
 * Parses cookies from the request headers
 */
export const getCookieValue = (req: Request, cookieName: string): string | undefined => {
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return undefined;

  const cookies = cookieHeader.split(';');
  for (const cookie of cookies) {
    const [key, val] = cookie.trim().split('=');
    if (key === cookieName && val) {
      return decodeURIComponent(val);
    }
  }
  return undefined;
};
