import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const SECRET = process.env.SESSION_SECRET || "nidaa-gram-secret";

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "unauthorized", message: "يجب تسجيل الدخول" });
  }
  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, SECRET) as { userId: number };
    (req as any).userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ error: "invalid_token", message: "الجلسة منتهية، يرجى تسجيل الدخول مجدداً" });
  }
}
