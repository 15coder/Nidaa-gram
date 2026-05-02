import { Router } from "express";
import { db } from "@workspace/db";
import { botLogsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { CreateBotLogBody, ListBotLogsQueryParams, GetBotLogParams } from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth";

const router = Router();

router.get("/bot-logs", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  const parsed = ListBotLogsQueryParams.safeParse({
    contactId: req.query.contactId ? Number(req.query.contactId) : undefined,
    limit: req.query.limit ? Number(req.query.limit) : 50,
    offset: req.query.offset ? Number(req.query.offset) : 0,
  });
  if (!parsed.success) return res.status(400).json({ error: "validation_error", message: parsed.error.message });

  const { contactId, limit, offset } = parsed.data;
  const conditions = [eq(botLogsTable.userId, userId)];
  if (contactId) conditions.push(eq(botLogsTable.contactId, contactId));

  const logs = await db.select().from(botLogsTable)
    .where(and(...conditions))
    .orderBy(desc(botLogsTable.createdAt))
    .limit(limit ?? 50)
    .offset(offset ?? 0);

  return res.json(logs.map(l => ({
    id: l.id, userId: l.userId, contactId: l.contactId, contactName: l.contactName,
    incomingMessage: l.incomingMessage, botReply: l.botReply,
    wasAutoSent: l.wasAutoSent, wasBlacklisted: l.wasBlacklisted,
    mediaType: l.mediaType, createdAt: l.createdAt,
  })));
});

router.post("/bot-logs", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  const parsed = CreateBotLogBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "validation_error", message: parsed.error.message });

  const [log] = await db.insert(botLogsTable).values({ ...parsed.data, userId }).returning();
  return res.status(201).json({
    id: log.id, userId: log.userId, contactId: log.contactId, contactName: log.contactName,
    incomingMessage: log.incomingMessage, botReply: log.botReply,
    wasAutoSent: log.wasAutoSent, wasBlacklisted: log.wasBlacklisted,
    mediaType: log.mediaType, createdAt: log.createdAt,
  });
});

router.get("/bot-logs/:id", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  const params = GetBotLogParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) return res.status(400).json({ error: "validation_error", message: params.error.message });

  const [log] = await db.select().from(botLogsTable)
    .where(and(eq(botLogsTable.id, params.data.id), eq(botLogsTable.userId, userId)))
    .limit(1);
  if (!log) return res.status(404).json({ error: "not_found", message: "السجل غير موجود" });

  return res.json({
    id: log.id, userId: log.userId, contactId: log.contactId, contactName: log.contactName,
    incomingMessage: log.incomingMessage, botReply: log.botReply,
    wasAutoSent: log.wasAutoSent, wasBlacklisted: log.wasBlacklisted,
    mediaType: log.mediaType, createdAt: log.createdAt,
  });
});

export default router;
