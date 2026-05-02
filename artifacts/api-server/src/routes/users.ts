import { Router } from "express";
import { db } from "@workspace/db";
import { userProfilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { UpdateUserProfileBody } from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth";

const router = Router();

router.get("/users/profile", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  const [profile] = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, userId)).limit(1);
  if (!profile) return res.status(404).json({ error: "not_found", message: "الملف الشخصي غير موجود" });
  return res.json({
    id: profile.id,
    userId: profile.userId,
    userName: profile.userName,
    dialect: profile.dialect,
    emojiPattern: profile.emojiPattern,
    personalityTone: profile.personalityTone,
    writingStyleDescription: profile.writingStyleDescription,
    telegramBotToken: profile.telegramBotToken,
    telegramUserSessionString: profile.telegramUserSessionString,
    blacklistedTopics: profile.blacklistedTopics ?? [],
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  });
});

router.put("/users/profile", authMiddleware, async (req, res) => {
  const userId = (req as any).userId as number;
  const parsed = UpdateUserProfileBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "validation_error", message: parsed.error.message });

  const data = parsed.data;
  const [updated] = await db.update(userProfilesTable)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(userProfilesTable.userId, userId))
    .returning();

  return res.json({
    id: updated.id,
    userId: updated.userId,
    userName: updated.userName,
    dialect: updated.dialect,
    emojiPattern: updated.emojiPattern,
    personalityTone: updated.personalityTone,
    writingStyleDescription: updated.writingStyleDescription,
    telegramBotToken: updated.telegramBotToken,
    telegramUserSessionString: updated.telegramUserSessionString,
    blacklistedTopics: updated.blacklistedTopics ?? [],
    createdAt: updated.createdAt,
    updatedAt: updated.updatedAt,
  });
});

export default router;
