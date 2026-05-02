import { pgTable, text, serial, integer, boolean, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;

export const userProfilesTable = pgTable("user_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  userName: text("user_name").notNull().default(""),
  dialect: text("dialect").notNull().default("سورية"),
  emojiPattern: text("emoji_pattern").notNull().default("معتدل"),
  personalityTone: text("personality_tone").notNull().default("مرح"),
  writingStyleDescription: text("writing_style_description").notNull().default(""),
  telegramBotToken: text("telegram_bot_token"),
  telegramUserSessionString: text("telegram_user_session_string"),
  blacklistedTopics: text("blacklisted_topics").array().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertUserProfileSchema = createInsertSchema(userProfilesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfilesTable.$inferSelect;

export const contactsTable = pgTable("contacts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  contactName: text("contact_name").notNull(),
  telegramUsername: text("telegram_username"),
  relationType: text("relation_type").notNull().default("غير معروف"),
  customRules: text("custom_rules"),
  blacklistAction: text("blacklist_action").notNull().default("excuse_and_continue"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertContactSchema = createInsertSchema(contactsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertContact = z.infer<typeof insertContactSchema>;
export type Contact = typeof contactsTable.$inferSelect;

export const botLogsTable = pgTable("bot_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  contactId: integer("contact_id").references(() => contactsTable.id),
  contactName: text("contact_name").notNull(),
  incomingMessage: text("incoming_message").notNull(),
  botReply: text("bot_reply").notNull(),
  wasAutoSent: boolean("was_auto_sent").notNull().default(true),
  wasBlacklisted: boolean("was_blacklisted").notNull().default(false),
  mediaType: text("media_type"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertBotLogSchema = createInsertSchema(botLogsTable).omit({ id: true, createdAt: true });
export type InsertBotLog = z.infer<typeof insertBotLogSchema>;
export type BotLog = typeof botLogsTable.$inferSelect;

export const dailyUpdatesTable = pgTable("daily_updates", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  updateText: text("update_text").notNull(),
  date: date("date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertDailyUpdateSchema = createInsertSchema(dailyUpdatesTable).omit({ id: true, createdAt: true });
export type InsertDailyUpdate = z.infer<typeof insertDailyUpdateSchema>;
export type DailyUpdate = typeof dailyUpdatesTable.$inferSelect;

export const botConfigsTable = pgTable("bot_configs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id).unique(),
  isActive: boolean("is_active").notNull().default(true),
  isEmergencyStopped: boolean("is_emergency_stopped").notNull().default(false),
  autoReplyEnabled: boolean("auto_reply_enabled").notNull().default(true),
  notifyOnImportant: boolean("notify_on_important").notNull().default(true),
  notifyOnBlacklisted: boolean("notify_on_blacklisted").notNull().default(true),
  maxHistoryMessages: integer("max_history_messages").notNull().default(50),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertBotConfigSchema = createInsertSchema(botConfigsTable).omit({ id: true, updatedAt: true });
export type InsertBotConfig = z.infer<typeof insertBotConfigSchema>;
export type BotConfig = typeof botConfigsTable.$inferSelect;
