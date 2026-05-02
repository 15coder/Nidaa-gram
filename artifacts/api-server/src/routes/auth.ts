import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, userProfilesTable, botConfigsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { RegisterBody, LoginBody } from "@workspace/api-zod";
import crypto from "crypto";
import jwt from "jsonwebtoken";

const router = Router();

const SECRET = process.env.SESSION_SECRET || "nidaa-gram-secret";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + SECRET).digest("hex");
}

function signToken(userId: number): string {
  return jwt.sign({ userId }, SECRET, { expiresIn: "30d" });
}

router.post("/auth/register", async (req, res) => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "validation_error", message: parsed.error.message });
  }

  const { name, email, password } = parsed.data;

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length > 0) {
    return res.status(400).json({ error: "email_exists", message: "البريد الإلكتروني مستخدم بالفعل" });
  }

  const passwordHash = hashPassword(password);
  const [user] = await db.insert(usersTable).values({ name, email, passwordHash }).returning();

  await db.insert(userProfilesTable).values({ userId: user.id, userName: name, blacklistedTopics: [] });
  await db.insert(botConfigsTable).values({ userId: user.id });

  const token = signToken(user.id);
  return res.status(201).json({ user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }, token });
});

router.post("/auth/login", async (req, res) => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "validation_error", message: parsed.error.message });
  }

  const { email, password } = parsed.data;
  const passwordHash = hashPassword(password);

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!user || user.passwordHash !== passwordHash) {
    return res.status(401).json({ error: "invalid_credentials", message: "البريد أو كلمة المرور غير صحيحة" });
  }

  const token = signToken(user.id);
  return res.json({ user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }, token });
});

router.post("/auth/logout", (_req, res) => {
  return res.json({ success: true });
});

router.get("/auth/me", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "unauthorized", message: "يجب تسجيل الدخول" });
  }
  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, SECRET) as { userId: number };
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, payload.userId)).limit(1);
    if (!user) return res.status(401).json({ error: "unauthorized", message: "المستخدم غير موجود" });
    return res.json({ id: user.id, name: user.name, email: user.email, createdAt: user.createdAt });
  } catch {
    return res.status(401).json({ error: "invalid_token", message: "الجلسة منتهية، يرجى تسجيل الدخول مجدداً" });
  }
});

export default router;
