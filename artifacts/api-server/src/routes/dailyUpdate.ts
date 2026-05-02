import { Router } from "express";
import { db } from "@workspace/db";
import { dailyUpdatesTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { SetDailyUpdateBody } from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth";

const router = Router();

router.get("/daily-update", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  const today = new Date().toISOString().split("T")[0];

  const [update] = await db.select().from(dailyUpdatesTable)
    .where(and(eq(dailyUpdatesTable.userId, userId), eq(dailyUpdatesTable.date, today)))
    .orderBy(desc(dailyUpdatesTable.createdAt))
    .limit(1);

  if (!update) return res.status(404).json({ error: "not_found", message: "لا يوجد تحديث لهذا اليوم" });
  return res.json({ id: update.id, userId: update.userId, updateText: update.updateText, date: update.date, createdAt: update.createdAt });
});

router.post("/daily-update", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  const parsed = SetDailyUpdateBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "validation_error", message: parsed.error.message });

  const today = new Date().toISOString().split("T")[0];
  const [update] = await db.insert(dailyUpdatesTable)
    .values({ userId, updateText: parsed.data.updateText, date: today })
    .returning();

  return res.json({ id: update.id, userId: update.userId, updateText: update.updateText, date: update.date, createdAt: update.createdAt });
});

export default router;
