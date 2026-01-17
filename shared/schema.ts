import { sql } from "drizzle-orm";
import { pgTable, text, varchar, date, boolean, integer, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export * from "./models/auth";

export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  sobrietyDate: date("sobriety_date"),
  currentStreak: integer("current_streak").default(0),
  longestStreak: integer("longest_streak").default(0),
  lastEntryDate: date("last_entry_date"),
});

export const dailyEntries = pgTable("daily_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  entryDate: date("entry_date").notNull(),
  wasResentful: boolean("was_resentful"),
  wasDishonest: boolean("was_dishonest"),
  promptlyAdmittedWrong: boolean("promptly_admitted_wrong"),
  owesApology: boolean("owes_apology"),
  actedFromFear: boolean("acted_from_fear"),
  keptSomethingSecret: boolean("kept_something_secret"),
  thoughtOfOthers: boolean("thought_of_others"),
  wasKindAndLoving: boolean("was_kind_and_loving"),
  reachedOutToRecovery: boolean("reached_out_to_recovery"),
  connectedWithHigherPower: boolean("connected_with_higher_power"),
  wasResentfulElaboration: text("was_resentful_elaboration"),
  wasDishonestElaboration: text("was_dishonest_elaboration"),
  promptlyAdmittedWrongElaboration: text("promptly_admitted_wrong_elaboration"),
  owesApologyElaboration: text("owes_apology_elaboration"),
  actedFromFearElaboration: text("acted_from_fear_elaboration"),
  keptSomethingSecretElaboration: text("kept_something_secret_elaboration"),
  thoughtOfOthersElaboration: text("thought_of_others_elaboration"),
  wasKindAndLovingElaboration: text("was_kind_and_loving_elaboration"),
  reachedOutToRecoveryElaboration: text("reached_out_to_recovery_elaboration"),
  connectedWithHigherPowerElaboration: text("connected_with_higher_power_elaboration"),
  notes: text("notes"),
}, (table) => [
  index("daily_entries_user_date_idx").on(table.userId, table.entryDate),
]);

export const userProfilesRelations = relations(userProfiles, ({ many }) => ({
  entries: many(dailyEntries),
}));

export const dailyEntriesRelations = relations(dailyEntries, ({ one }) => ({
  profile: one(userProfiles, {
    fields: [dailyEntries.userId],
    references: [userProfiles.userId],
  }),
}));

export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
});

export const insertDailyEntrySchema = createInsertSchema(dailyEntries).omit({
  id: true,
});

export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertDailyEntry = z.infer<typeof insertDailyEntrySchema>;
export type DailyEntry = typeof dailyEntries.$inferSelect;
