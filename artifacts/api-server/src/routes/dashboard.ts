import { Router } from "express";
import { db } from "@workspace/db";
import { botLogsTable, contactsTable, botConfigsTable } from "@workspace/db";
import { eq, and, gte, count, desc } from "drizzle-orm";
import { GetRecentLogsQueryParams } from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth";

const router = Router();

router.get("/dashboard/summary", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalContactsResult] = await db.select({ value: count() }).from(contactsTable).where(eq(contactsTable.userId, userId));
  const [activeContactsResult] = await db.select({ value: count() }).from(contactsTable)
    .where(and(eq(contactsTable.userId, userId), eq(contactsTable.isActive, true)));
  const [totalRepliesResult] = await db.select({ value: count() }).from(botLogsTable).where(eq(botLogsTable.userId, userId));
  const [repliesTodayResult] = await db.select({ value: count() }).from(botLogsTable)
    .where(and(eq(botLogsTable.userId, userId), gte(botLogsTable.createdAt, today)));
  const [blacklistedTodayResult] = await db.select({ value: count() }).from(botLogsTable)
    .where(and(eq(botLogsTable.userId, userId), eq(botLogsTable.wasBlacklisted, true), gte(botLogsTable.createdAt, today)));

  const [config] = await db.select().from(botConfigsTable).where(eq(botConfigsTable.userId, userId)).limit(1);

  return res.json({
    totalContacts: Number(totalContactsResult?.value ?? 0),
    totalRepliesTotal: Number(totalRepliesResult?.value ?? 0),
    repliesToday: Number(repliesTodayResult?.value ?? 0),
    blacklistedHandledToday: Number(blacklistedTodayResult?.value ?? 0),
    isActive: config?.isActive ?? false,
    isEmergencyStopped: config?.isEmergencyStopped ?? false,
    activeContactsCount: Number(activeContactsResult?.value ?? 0),
  });
});

router.get("/dashboard/recent-logs", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  const parsed = GetRecentLogsQueryParams.safeParse({
    limit: req.query.limit ? Number(req.query.limit) : 10,
  });
  if (!parsed.success) return res.status(400).json({ error: "validation_error", message: parsed.error.message });

  const logs = await db.select().from(botLogsTable)
    .where(eq(botLogsTable.userId, userId))
    .orderBy(desc(botLogsTable.createdAt))
    .limit(parsed.data.limit ?? 10);

  return res.json(logs.map(l => ({
    id: l.id, userId: l.userId, contactId: l.contactId, contactName: l.contactName,
    incomingMessage: l.incomingMessage, botReply: l.botReply,
    wasAutoSent: l.wasAutoSent, wasBlacklisted: l.wasBlacklisted,
    mediaType: l.mediaType, createdAt: l.createdAt,
  })));
});

export default router;
