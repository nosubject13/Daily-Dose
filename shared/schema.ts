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
  // Original questions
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
  // New "Daily Inventory" questions from provided file
  amICleanToday: boolean("am_i_clean_today"),
  amICleanTodayElaboration: text("am_i_clean_today_elaboration"),
  actedDifferently: text("acted_differently"),
  diseaseRunLife: boolean("disease_run_life"),
  diseaseRunLifeElaboration: text("disease_run_life_elaboration"),
  wishHadNotDone: text("wish_had_not_done"),
  leftUndone: text("left_undone"),
  goodToMyself: boolean("good_to_myself"),
  goodToMyselfElaboration: text("good_to_myself_elaboration"),
  wasTodayGoodDay: boolean("was_today_good_day"),
  wasTodayGoodDayElaboration: text("was_today_good_day_elaboration"),
  wasIHappy: boolean("was_i_happy"),
  wasIHappyElaboration: text("was_i_happy_elaboration"),
  wasISerene: boolean("was_i_serene"),
  wasISereneElaboration: text("was_i_serene_elaboration"),
  talkToSponsor: boolean("talk_to_sponsor"),
  talkToSponsorElaboration: text("talk_to_sponsor_elaboration"),
  attendMeeting: boolean("attend_meeting"),
  attendMeetingElaboration: text("attend_meeting_elaboration"),
  sharedExperiences: boolean("shared_experiences"),
  sharedExperiencesElaboration: text("shared_experiences_elaboration"),
  peopleITrust: text("people_i_trust"),
  whoHasTrustInMe: text("who_has_trust_in_me"),
  readLiterature: boolean("read_literature"),
  readLiteratureElaboration: text("read_literature_elaboration"),
  stepsConsciouslyWorked: text("steps_consciously_worked"),
  admitPowerlessness: boolean("admit_powerlessness"),
  admitPowerlessnessElaboration: text("admit_powerlessness_elaboration"),
  trustHigherPower: boolean("trust_higher_power"),
  trustHigherPowerElaboration: text("trust_higher_power_elaboration"),
  learnedAboutMyself: text("learned_about_myself"),
  makeAmends: boolean("make_amends"),
  makeAmendsElaboration: text("make_amends_elaboration"),
  oweAnyAmends: boolean("owe_any_amends"),
  oweAnyAmendsElaboration: text("owe_any_amends_elaboration"),
  admitFault: boolean("admit_fault"),
  admitFaultElaboration: text("admit_fault_elaboration"),
  worryYesterdayTomorrow: boolean("worry_yesterday_tomorrow"),
  worryYesterdayTomorrowElaboration: text("worry_yesterday_tomorrow_elaboration"),
  acceptMyself: boolean("accept_myself"),
  acceptMyselfElaboration: text("accept_myself_elaboration"),
  partOfHumanity: boolean("part_of_humanity"),
  partOfHumanityElaboration: text("part_of_humanity_elaboration"),
  becomeObsessed: boolean("become_obsessed"),
  becomeObsessedElaboration: text("become_obsessed_elaboration"),
  gratefulFor: text("grateful_for"),
  causeHarm: boolean("cause_harm"),
  causeHarmElaboration: text("cause_harm_elaboration"),
  willingToChange: boolean("willing_to_change"),
  willingToChangeElaboration: text("willing_to_change_elaboration"),
  prayOrMeditate: boolean("pray_or_meditate"),
  prayOrMeditateElaboration: text("pray_or_meditate_elaboration"),
  prayerEffect: text("prayer_effect"),
  spiritualPrinciplesPracticed: text("spiritual_principles_practiced"),
  mostImportantStayClean: boolean("most_important_stay_clean"),
  mostImportantStayCleanElaboration: text("most_important_stay_clean_elaboration"),
  giveOfMyself: boolean("give_of_myself"),
  giveOfMyselfElaboration: text("give_of_myself_elaboration"),
  fearInLife: boolean("fear_in_life"),
  fearInLifeElaboration: text("fear_in_life_elaboration"),
  intenseJoyOrPain: boolean("intense_joy_or_pain"),
  intenseJoyOrPainElaboration: text("intense_joy_or_pain_elaboration"),
  callOrVisitSomeone: boolean("call_or_visit_someone"),
  callOrVisitSomeoneElaboration: text("call_or_visit_someone_elaboration"),
  prayWellbeingOthers: boolean("pray_wellbeing_others"),
  prayWellbeingOthersElaboration: text("pray_wellbeing_others_elaboration"),
  peacefulToday: boolean("peaceful_today"),
  peacefulTodayElaboration: text("peaceful_today_elaboration"),
  rememberChoice: boolean("remember_choice"),
  rememberChoiceElaboration: text("remember_choice_elaboration"),
  notes: text("notes"),
}, (table) => [
  index("daily_entries_user_date_idx").on(table.userId, table.entryDate),
]);

export const userProfilesRelations = relations(userProfiles, ({ many }) => ({
  entries: many(dailyEntries),
  gratitudeEntries: many(gratitudeEntries),
  morningCheckins: many(morningCheckins),
  spotCheckins: many(spotCheckins),
}));

export const dailyEntriesRelations = relations(dailyEntries, ({ one }) => ({
  profile: one(userProfiles, {
    fields: [dailyEntries.userId],
    references: [userProfiles.userId],
  }),
}));

export const gratitudeEntries = pgTable("gratitude_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  entryDate: date("entry_date").notNull(),
  item1: text("item1"),
  item2: text("item2"),
  item3: text("item3"),
  item4: text("item4"),
  item5: text("item5"),
});

export const morningCheckins = pgTable("morning_checkins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  entryDate: date("entry_date").notNull(),
  rememberWorstDay: boolean("remember_worst_day"),
  recoveryPlan: text("recovery_plan"),
  focusedOnClean: boolean("focused_on_clean"),
  askForGuidance: boolean("ask_for_guidance"),
  willingStayClean: boolean("willing_stay_clean"),
  actSelfless: text("act_selfless"),
});

export const spotCheckins = pgTable("spot_checkins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  entryDate: date("entry_date").notNull(),
  wasIClean: boolean("was_i_clean"),
  gratefulToBeAlive: boolean("grateful_to_be_alive"),
  oweAmends: boolean("owe_amends"),
  didIObsess: boolean("did_i_obsess"),
  focusedOnPresent: boolean("focused_on_present"),
  lostSpiritualPerspective: boolean("lost_spiritual_perspective"),
  holdingResentments: boolean("holding_resentments"),
  doForOthers: text("do_for_others"),
  meetingsAttended: integer("meetings_attended").default(0),
});

export const gratitudeEntriesRelations = relations(gratitudeEntries, ({ one }) => ({
  user: one(userProfiles, { fields: [gratitudeEntries.userId], references: [userProfiles.userId] }),
}));

export const morningCheckinsRelations = relations(morningCheckins, ({ one }) => ({
  user: one(userProfiles, { fields: [morningCheckins.userId], references: [userProfiles.userId] }),
}));

export const spotCheckinsRelations = relations(spotCheckins, ({ one }) => ({
  user: one(userProfiles, { fields: [spotCheckins.userId], references: [userProfiles.userId] }),
}));

export const emergencyResponses = pgTable("emergency_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  entryDate: date("entry_date").notNull(),
  whatHappened: text("what_happened"),
  currentFeelings: text("current_feelings"),
  partThreatened: text("part_threatened"),
  dishonestFearfulSelfCentered: text("dishonest_fearful_self_centered"),
  myPartNotMyPart: text("my_part_not_my_part"),
  surrenderLooksLike: text("surrender_looks_like"),
  recoveryAction: text("recovery_action"),
});

export const emergencyResponsesRelations = relations(emergencyResponses, ({ one }) => ({
  user: one(userProfiles, { fields: [emergencyResponses.userId], references: [userProfiles.userId] }),
}));

export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
});

export const insertDailyEntrySchema = createInsertSchema(dailyEntries).omit({
  id: true,
});

export const insertGratitudeEntrySchema = createInsertSchema(gratitudeEntries).omit({ id: true });
export const insertMorningCheckinSchema = createInsertSchema(morningCheckins).omit({ id: true });
export const insertSpotCheckinSchema = createInsertSchema(spotCheckins).omit({ id: true });
export const insertEmergencyResponseSchema = createInsertSchema(emergencyResponses).omit({ id: true });

export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertDailyEntry = z.infer<typeof insertDailyEntrySchema>;
export type DailyEntry = typeof dailyEntries.$inferSelect;
export type GratitudeEntry = typeof gratitudeEntries.$inferSelect;
export type MorningCheckin = typeof morningCheckins.$inferSelect;
export type SpotCheckin = typeof spotCheckins.$inferSelect;
export type EmergencyResponse = typeof emergencyResponses.$inferSelect;
