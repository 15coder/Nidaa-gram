import { Router } from "express";
import { db } from "@workspace/db";
import { botConfigsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { UpdateBotConfigBody } from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth";

const router = Router();

async function getOrCreateConfig(userId: number) {
  let [config] = await db.select().from(botConfigsTable).where(eq(botConfigsTable.userId, userId)).limit(1);
  if (!config) {
    [config] = await db.insert(botConfigsTable).values({ userId }).returning();
  }
  return config;
}

router.get("/bot-config", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  const config = await getOrCreateConfig(userId);
  return res.json({
    id: config.id, userId: config.userId, isActive: config.isActive,
    isEmergencyStopped: config.isEmergencyStopped, autoReplyEnabled: config.autoReplyEnabled,
    notifyOnImportant: config.notifyOnImportant, notifyOnBlacklisted: config.notifyOnBlacklisted,
    maxHistoryMessages: config.maxHistoryMessages, updatedAt: config.updatedAt,
  });
});

router.put("/bot-config", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  const parsed = UpdateBotConfigBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "validation_error", message: parsed.error.message });

  await getOrCreateConfig(userId);
  const [config] = await db.update(botConfigsTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(botConfigsTable.userId, userId))
    .returning();

  return res.json({
    id: config.id, userId: config.userId, isActive: config.isActive,
    isEmergencyStopped: config.isEmergencyStopped, autoReplyEnabled: config.autoReplyEnabled,
    notifyOnImportant: config.notifyOnImportant, notifyOnBlacklisted: config.notifyOnBlacklisted,
    maxHistoryMessages: config.maxHistoryMessages, updatedAt: config.updatedAt,
  });
});

router.post("/bot-config/emergency-stop", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  await getOrCreateConfig(userId);
  const [config] = await db.update(botConfigsTable)
    .set({ isEmergencyStopped: true, isActive: false, updatedAt: new Date() })
    .where(eq(botConfigsTable.userId, userId))
    .returning();

  return res.json({
    id: config.id, userId: config.userId, isActive: config.isActive,
    isEmergencyStopped: config.isEmergencyStopped, autoReplyEnabled: config.autoReplyEnabled,
    notifyOnImportant: config.notifyOnImportant, notifyOnBlacklisted: config.notifyOnBlacklisted,
    maxHistoryMessages: config.maxHistoryMessages, updatedAt: config.updatedAt,
  });
});

router.post("/bot-config/emergency-resume", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  await getOrCreateConfig(userId);
  const [config] = await db.update(botConfigsTable)
    .set({ isEmergencyStopped: false, isActive: true, updatedAt: new Date() })
    .where(eq(botConfigsTable.userId, userId))
    .returning();

  return res.json({
    id: config.id, userId: config.userId, isActive: config.isActive,
    isEmergencyStopped: config.isEmergencyStopped, autoReplyEnabled: config.autoReplyEnabled,
    notifyOnImportant: config.notifyOnImportant, notifyOnBlacklisted: config.notifyOnBlacklisted,
    maxHistoryMessages: config.maxHistoryMessages, updatedAt: config.updatedAt,
  });
});

export default router;
