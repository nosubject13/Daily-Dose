import { 
  userProfiles, 
  dailyEntries, 
  gratitudeEntries,
  morningCheckins,
  spotCheckins,
  emergencyResponses,
  type UserProfile, 
  type InsertUserProfile,
  type DailyEntry,
  type InsertDailyEntry,
  type GratitudeEntry,
  type MorningCheckin,
  type SpotCheckin,
  type EmergencyResponse,
  insertMorningCheckinSchema,
  insertSpotCheckinSchema,
  insertGratitudeEntrySchema
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  getProfile(userId: string): Promise<UserProfile | undefined>;
  createProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateProfile(userId: string, updates: Partial<InsertUserProfile>): Promise<UserProfile | undefined>;
  
  getEntry(userId: string, date: string): Promise<DailyEntry | undefined>;
  getEntries(userId: string): Promise<DailyEntry[]>;
  createEntry(entry: InsertDailyEntry): Promise<DailyEntry>;
  updateEntry(userId: string, date: string, updates: Partial<InsertDailyEntry>): Promise<DailyEntry | undefined>;
  
  getGratitudeEntry(userId: string, date: string): Promise<GratitudeEntry | undefined>;
  createGratitudeEntry(entry: any): Promise<GratitudeEntry>;
  
  getMorningCheckin(userId: string, date: string): Promise<MorningCheckin | undefined>;
  createMorningCheckin(checkin: any): Promise<MorningCheckin>;
  
  getSpotCheckin(userId: string, date: string): Promise<SpotCheckin | undefined>;
  createSpotCheckin(checkin: any): Promise<SpotCheckin>;
  getMeetingsCountLast30Days(userId: string): Promise<number>;
  
  createEmergencyResponse(response: any): Promise<EmergencyResponse>;
  
  // History methods (30 days)
  getMorningHistory(userId: string): Promise<MorningCheckin[]>;
  getGratitudeHistory(userId: string): Promise<GratitudeEntry[]>;
  getNightlyHistory(userId: string): Promise<SpotCheckin[]>;
  getInventoryHistory(userId: string): Promise<DailyEntry[]>;
  getEmergencyHistory(userId: string): Promise<EmergencyResponse[]>;
}

export class DatabaseStorage implements IStorage {
  async getProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId));
    return profile || undefined;
  }

  async createProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const [newProfile] = await db.insert(userProfiles).values(profile).returning();
    return newProfile;
  }

  async updateProfile(userId: string, updates: Partial<InsertUserProfile>): Promise<UserProfile | undefined> {
    const [updatedProfile] = await db
      .update(userProfiles)
      .set(updates)
      .where(eq(userProfiles.userId, userId))
      .returning();
    return updatedProfile || undefined;
  }

  async getEntry(userId: string, date: string): Promise<DailyEntry | undefined> {
    const [entry] = await db
      .select()
      .from(dailyEntries)
      .where(and(eq(dailyEntries.userId, userId), eq(dailyEntries.entryDate, date)));
    return entry || undefined;
  }

  async getEntries(userId: string): Promise<DailyEntry[]> {
    return db
      .select()
      .from(dailyEntries)
      .where(eq(dailyEntries.userId, userId))
      .orderBy(desc(dailyEntries.entryDate));
  }

  async createEntry(entry: InsertDailyEntry): Promise<DailyEntry> {
    const [newEntry] = await db.insert(dailyEntries).values(entry).returning();
    return newEntry;
  }

  async updateEntry(userId: string, date: string, updates: Partial<InsertDailyEntry>): Promise<DailyEntry | undefined> {
    const [updatedEntry] = await db
      .update(dailyEntries)
      .set(updates)
      .where(and(eq(dailyEntries.userId, userId), eq(dailyEntries.entryDate, date)))
      .returning();
    return updatedEntry || undefined;
  }

  async getGratitudeEntry(userId: string, date: string): Promise<GratitudeEntry | undefined> {
    const [entry] = await db.select().from(gratitudeEntries).where(and(eq(gratitudeEntries.userId, userId), eq(gratitudeEntries.entryDate, date)));
    return entry;
  }
  async createGratitudeEntry(entry: any): Promise<GratitudeEntry> {
    const [newEntry] = await db.insert(gratitudeEntries).values(entry).returning();
    return newEntry;
  }

  async getMorningCheckin(userId: string, date: string): Promise<MorningCheckin | undefined> {
    const [checkin] = await db.select().from(morningCheckins).where(and(eq(morningCheckins.userId, userId), eq(morningCheckins.entryDate, date)));
    return checkin;
  }
  async createMorningCheckin(checkin: any): Promise<MorningCheckin> {
    const [newCheckin] = await db.insert(morningCheckins).values(checkin).returning();
    return newCheckin;
  }

  async getSpotCheckin(userId: string, date: string): Promise<SpotCheckin | undefined> {
    const [checkin] = await db.select().from(spotCheckins).where(and(eq(spotCheckins.userId, userId), eq(spotCheckins.entryDate, date)));
    return checkin;
  }
  async createSpotCheckin(checkin: any): Promise<SpotCheckin> {
    const [newCheckin] = await db.insert(spotCheckins).values(checkin).returning();
    return newCheckin;
  }

  async getMeetingsCountLast30Days(userId: string): Promise<number> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dateStr = thirtyDaysAgo.toISOString().split('T')[0];

    const results = await db
      .select()
      .from(spotCheckins)
      .where(
        and(
          eq(spotCheckins.userId, userId),
          sql`${spotCheckins.entryDate} >= ${dateStr}`
        )
      );
    
    return results.reduce((acc, curr) => acc + (curr.meetingsAttended || 0), 0);
  }

  async createEmergencyResponse(response: any): Promise<EmergencyResponse> {
    const [newResponse] = await db.insert(emergencyResponses).values(response).returning();
    return newResponse;
  }

  // History methods (30 days)
  async getMorningHistory(userId: string): Promise<MorningCheckin[]> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dateStr = thirtyDaysAgo.toISOString().split('T')[0];
    
    return db.select().from(morningCheckins)
      .where(and(eq(morningCheckins.userId, userId), sql`${morningCheckins.entryDate} >= ${dateStr}`))
      .orderBy(desc(morningCheckins.entryDate));
  }

  async getGratitudeHistory(userId: string): Promise<GratitudeEntry[]> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dateStr = thirtyDaysAgo.toISOString().split('T')[0];
    
    return db.select().from(gratitudeEntries)
      .where(and(eq(gratitudeEntries.userId, userId), sql`${gratitudeEntries.entryDate} >= ${dateStr}`))
      .orderBy(desc(gratitudeEntries.entryDate));
  }

  async getNightlyHistory(userId: string): Promise<SpotCheckin[]> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dateStr = thirtyDaysAgo.toISOString().split('T')[0];
    
    return db.select().from(spotCheckins)
      .where(and(eq(spotCheckins.userId, userId), sql`${spotCheckins.entryDate} >= ${dateStr}`))
      .orderBy(desc(spotCheckins.entryDate));
  }

  async getInventoryHistory(userId: string): Promise<DailyEntry[]> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dateStr = thirtyDaysAgo.toISOString().split('T')[0];
    
    return db.select().from(dailyEntries)
      .where(and(eq(dailyEntries.userId, userId), sql`${dailyEntries.entryDate} >= ${dateStr}`))
      .orderBy(desc(dailyEntries.entryDate));
  }

  async getEmergencyHistory(userId: string): Promise<EmergencyResponse[]> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dateStr = thirtyDaysAgo.toISOString().split('T')[0];
    
    return db.select().from(emergencyResponses)
      .where(and(eq(emergencyResponses.userId, userId), sql`${emergencyResponses.entryDate} >= ${dateStr}`))
      .orderBy(desc(emergencyResponses.entryDate));
  }
}

export const storage = new DatabaseStorage();
