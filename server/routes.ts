import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, registerAuthRoutes } from "./replit_integrations/auth";
import { insertDailyEntrySchema } from "@shared/schema";
import { z } from "zod";

function calculateStreak(entries: Array<{ entryDate: string | Date }>, today: string): { currentStreak: number; isStreakActive: boolean } {
  if (!entries.length) return { currentStreak: 0, isStreakActive: false };
  
  const sortedDates = entries
    .map(e => typeof e.entryDate === 'string' ? e.entryDate : e.entryDate.toISOString().split('T')[0])
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  
  const mostRecent = sortedDates[0];
  if (mostRecent !== today && mostRecent !== yesterdayStr) {
    return { currentStreak: 0, isStreakActive: false };
  }
  
  let streak = 1;
  let currentDate = new Date(mostRecent);
  
  for (let i = 1; i < sortedDates.length; i++) {
    const prevDate = new Date(currentDate);
    prevDate.setDate(prevDate.getDate() - 1);
    const prevDateStr = prevDate.toISOString().split('T')[0];
    
    if (sortedDates[i] === prevDateStr) {
      streak++;
      currentDate = prevDate;
    } else {
      break;
    }
  }
  
  return { currentStreak: streak, isStreakActive: mostRecent === today };
}

async function updateStreakForUser(userId: string) {
  const entries = await storage.getEntries(userId);
  const today = new Date().toISOString().split('T')[0];
  const { currentStreak } = calculateStreak(entries, today);
  
  const profile = await storage.getProfile(userId);
  if (profile) {
    const longestStreak = Math.max(profile.longestStreak || 0, currentStreak);
    const lastEntryDate = entries.length > 0 ? 
      (typeof entries[0].entryDate === 'string' ? entries[0].entryDate : entries[0].entryDate.toISOString().split('T')[0]) 
      : null;
    
    await storage.updateProfile(userId, {
      currentStreak,
      longestStreak,
      lastEntryDate,
    });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  app.get("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      let profile = await storage.getProfile(userId);
      
      if (!profile) {
        profile = await storage.createProfile({ userId });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.patch("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { sobrietyDate } = req.body;
      
      if (sobrietyDate) {
        const dateObj = new Date(sobrietyDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (dateObj > today) {
          return res.status(400).json({ message: "Sobriety date cannot be in the future" });
        }
      }
      
      let profile = await storage.getProfile(userId);
      
      if (!profile) {
        profile = await storage.createProfile({ userId, sobrietyDate });
      } else {
        profile = await storage.updateProfile(userId, { sobrietyDate });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  app.get("/api/entries/today", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const today = new Date().toISOString().split('T')[0];
      
      const entry = await storage.getEntry(userId, today);
      res.json(entry || null);
    } catch (error) {
      console.error("Error fetching today's entry:", error);
      res.status(500).json({ message: "Failed to fetch today's entry" });
    }
  });

  app.get("/api/entries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const entries = await storage.getEntries(userId);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching entries:", error);
      res.status(500).json({ message: "Failed to fetch entries" });
    }
  });

  const createEntrySchema = z.object({
    entryDate: z.string(),
    wasResentful: z.boolean(),
    wasDishonest: z.boolean(),
    promptlyAdmittedWrong: z.boolean(),
    owesApology: z.boolean(),
    actedFromFear: z.boolean(),
    keptSomethingSecret: z.boolean(),
    thoughtOfOthers: z.boolean(),
    wasKindAndLoving: z.boolean(),
    reachedOutToRecovery: z.boolean(),
    connectedWithHigherPower: z.boolean(),
    notes: z.string().nullable().optional(),
  });

  const updateEntrySchema = z.object({
    entryDate: z.string(),
    wasResentful: z.boolean().optional(),
    wasDishonest: z.boolean().optional(),
    promptlyAdmittedWrong: z.boolean().optional(),
    owesApology: z.boolean().optional(),
    actedFromFear: z.boolean().optional(),
    keptSomethingSecret: z.boolean().optional(),
    thoughtOfOthers: z.boolean().optional(),
    wasKindAndLoving: z.boolean().optional(),
    reachedOutToRecovery: z.boolean().optional(),
    connectedWithHigherPower: z.boolean().optional(),
    notes: z.string().nullable().optional(),
  });

  app.post("/api/entries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = createEntrySchema.safeParse(req.body);
      
      if (!parsed.success) {
        return res.status(400).json({ message: "All 10 questions must be answered", errors: parsed.error.errors });
      }
      
      const { entryDate, ...data } = parsed.data;
      
      const existingEntry = await storage.getEntry(userId, entryDate);
      if (existingEntry) {
        return res.status(400).json({ message: "Entry already exists for this date. Use PATCH to update." });
      }
      
      const entry = await storage.createEntry({
        userId,
        entryDate,
        ...data,
      });
      
      await updateStreakForUser(userId);
      
      res.status(201).json(entry);
    } catch (error) {
      console.error("Error creating entry:", error);
      res.status(500).json({ message: "Failed to create entry" });
    }
  });

  app.patch("/api/entries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = updateEntrySchema.safeParse(req.body);
      
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid request body", errors: parsed.error.errors });
      }
      
      const { entryDate, ...data } = parsed.data;
      
      const entry = await storage.updateEntry(userId, entryDate, data);
      
      if (!entry) {
        return res.status(404).json({ message: "Entry not found" });
      }
      
      await updateStreakForUser(userId);
      
      res.json(entry);
    } catch (error) {
      console.error("Error updating entry:", error);
      res.status(500).json({ message: "Failed to update entry" });
    }
  });

  return httpServer;
}
