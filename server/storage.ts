import { 
  userProfiles, 
  dailyEntries, 
  type UserProfile, 
  type InsertUserProfile,
  type DailyEntry,
  type InsertDailyEntry
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  getProfile(userId: string): Promise<UserProfile | undefined>;
  createProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateProfile(userId: string, updates: Partial<InsertUserProfile>): Promise<UserProfile | undefined>;
  
  getEntry(userId: string, date: string): Promise<DailyEntry | undefined>;
  getEntries(userId: string): Promise<DailyEntry[]>;
  createEntry(entry: InsertDailyEntry): Promise<DailyEntry>;
  updateEntry(userId: string, date: string, updates: Partial<InsertDailyEntry>): Promise<DailyEntry | undefined>;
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
}

export const storage = new DatabaseStorage();
