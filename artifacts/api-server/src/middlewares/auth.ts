import { Request, Response, NextFunction } from "express";

const DEFAULT_USER_ID = 1;

export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  (req as any).userId = DEFAULT_USER_ID;
  next();
}
