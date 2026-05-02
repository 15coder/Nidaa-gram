import { Router } from "express";
import { db } from "@workspace/db";
import { contactsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateContactBody, UpdateContactBody, GetContactParams, UpdateContactParams, DeleteContactParams } from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth";

const router = Router();

router.get("/contacts", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  const contacts = await db.select().from(contactsTable).where(eq(contactsTable.userId, userId));
  return res.json(contacts.map(c => ({
    id: c.id, userId: c.userId, contactName: c.contactName,
    telegramUsername: c.telegramUsername, relationType: c.relationType,
    customRules: c.customRules, blacklistAction: c.blacklistAction,
    isActive: c.isActive, createdAt: c.createdAt, updatedAt: c.updatedAt,
  })));
});

router.post("/contacts", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  const parsed = CreateContactBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "validation_error", message: parsed.error.message });

  const [contact] = await db.insert(contactsTable).values({ ...parsed.data, userId }).returning();
  return res.status(201).json({
    id: contact.id, userId: contact.userId, contactName: contact.contactName,
    telegramUsername: contact.telegramUsername, relationType: contact.relationType,
    customRules: contact.customRules, blacklistAction: contact.blacklistAction,
    isActive: contact.isActive, createdAt: contact.createdAt, updatedAt: contact.updatedAt,
  });
});

router.get("/contacts/:id", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  const params = GetContactParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) return res.status(400).json({ error: "validation_error", message: params.error.message });

  const [contact] = await db.select().from(contactsTable)
    .where(and(eq(contactsTable.id, params.data.id), eq(contactsTable.userId, userId)))
    .limit(1);
  if (!contact) return res.status(404).json({ error: "not_found", message: "جهة الاتصال غير موجودة" });

  return res.json({
    id: contact.id, userId: contact.userId, contactName: contact.contactName,
    telegramUsername: contact.telegramUsername, relationType: contact.relationType,
    customRules: contact.customRules, blacklistAction: contact.blacklistAction,
    isActive: contact.isActive, createdAt: contact.createdAt, updatedAt: contact.updatedAt,
  });
});

router.put("/contacts/:id", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  const params = UpdateContactParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) return res.status(400).json({ error: "validation_error", message: params.error.message });

  const parsed = UpdateContactBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "validation_error", message: parsed.error.message });

  const [contact] = await db.update(contactsTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(and(eq(contactsTable.id, params.data.id), eq(contactsTable.userId, userId)))
    .returning();
  if (!contact) return res.status(404).json({ error: "not_found", message: "جهة الاتصال غير موجودة" });

  return res.json({
    id: contact.id, userId: contact.userId, contactName: contact.contactName,
    telegramUsername: contact.telegramUsername, relationType: contact.relationType,
    customRules: contact.customRules, blacklistAction: contact.blacklistAction,
    isActive: contact.isActive, createdAt: contact.createdAt, updatedAt: contact.updatedAt,
  });
});

router.delete("/contacts/:id", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  const params = DeleteContactParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) return res.status(400).json({ error: "validation_error", message: params.error.message });

  await db.delete(contactsTable)
    .where(and(eq(contactsTable.id, params.data.id), eq(contactsTable.userId, userId)));
  return res.status(204).send();
});

export default router;
