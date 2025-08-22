import { Request, Response, NextFunction } from 'express';

declare module 'express-session' {
  interface SessionData {
    isAuthenticated?: boolean;
    userId?: string;
  }
}

export interface AuthenticatedRequest extends Request {
  isAuthenticated: boolean;
}

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const authenticatedReq = req as AuthenticatedRequest;
  
  if (req.session.isAuthenticated) {
    authenticatedReq.isAuthenticated = true;
    next();
  } else {
    res.status(401).json({ error: 'Authentication required' });
  }
};

export const optionalAuthMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const authenticatedReq = req as AuthenticatedRequest;
  authenticatedReq.isAuthenticated = !!req.session.isAuthenticated;
  next();
};