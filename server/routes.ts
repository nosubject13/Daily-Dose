import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, registerAuthRoutes } from "./replit_integrations/auth";
import { insertDailyEntrySchema } from "@shared/schema";
import { z } from "zod";

const jftCache: { date: string; content: JFTContent | null } = { date: "", content: null };

interface JFTContent {
  date: string;
  title: string;
  page: string;
  quote: string;
  source: string;
  reading: string;
  justForToday: string;
}

async function fetchJFT(): Promise<JFTContent | null> {
  const today = new Date().toISOString().split('T')[0];
  
  if (jftCache.date === today && jftCache.content) {
    return jftCache.content;
  }
  
  try {
    const response = await fetch('https://www.jftna.org/jft/');
    const html = await response.text();
    
    const dateMatch = html.match(/<h2>([^<]+)<\/h2>/);
    const titleMatch = html.match(/<h1>([^<]+)<\/h1>/);
    const pageMatch = html.match(/>Page\s+(\d+)</);
    const quoteMatch = html.match(/"<i>([^<]+)<\/i>"/);
    const sourceMatch = html.match(/Basic Text,\s*p\.\s*(\d+)/);
    
    const readingStartIndex = html.indexOf('Basic Text, p.');
    const readingEndIndex = html.indexOf('<b>Just for Today:');
    let reading = "";
    if (readingStartIndex !== -1 && readingEndIndex !== -1) {
      const readingSection = html.substring(readingStartIndex, readingEndIndex);
      const tdMatch = readingSection.match(/<td[^>]*>([^<]+(?:<[^>]+>[^<]*)*)<\/td>/s);
      if (tdMatch) {
        reading = tdMatch[1];
      } else {
        const afterSource = html.indexOf('<br><br>', readingStartIndex);
        if (afterSource !== -1) {
          reading = html.substring(afterSource + 8, readingEndIndex);
        }
      }
    }
    
    const jftMatch = html.match(/<b>Just for Today:\s*<\/b>([^<]+)/);
    
    reading = reading
      .replace(/<br\s*\/?><br\s*\/?>/gi, '\n\n')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<\/?i>/gi, '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    
    const content: JFTContent = {
      date: dateMatch?.[1]?.trim() || "",
      title: titleMatch?.[1]?.trim() || "",
      page: pageMatch?.[1] || "",
      quote: quoteMatch?.[1]?.replace(/\.\.\./g, '...').replace(/\s+/g, ' ').trim() || "",
      source: sourceMatch ? `Basic Text, p. ${sourceMatch[1]}` : "",
      reading: reading,
      justForToday: jftMatch?.[1]?.trim() || "",
    };
    
    jftCache.date = today;
    jftCache.content = content;
    
    return content;
  } catch (error) {
    console.error("Error fetching JFT:", error);
    return null;
  }
}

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

  app.get("/api/jft", async (req, res) => {
    try {
      const content = await fetchJFT();
      if (!content) {
        return res.status(503).json({ message: "Unable to fetch daily meditation" });
      }
      res.json(content);
    } catch (error) {
      console.error("Error in /api/jft:", error);
      res.status(500).json({ message: "Failed to fetch daily meditation" });
    }
  });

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
    wasResentfulElaboration: z.string().nullable().optional(),
    wasDishonestElaboration: z.string().nullable().optional(),
    promptlyAdmittedWrongElaboration: z.string().nullable().optional(),
    owesApologyElaboration: z.string().nullable().optional(),
    actedFromFearElaboration: z.string().nullable().optional(),
    keptSomethingSecretElaboration: z.string().nullable().optional(),
    thoughtOfOthersElaboration: z.string().nullable().optional(),
    wasKindAndLovingElaboration: z.string().nullable().optional(),
    reachedOutToRecoveryElaboration: z.string().nullable().optional(),
    connectedWithHigherPowerElaboration: z.string().nullable().optional(),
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
    wasResentfulElaboration: z.string().nullable().optional(),
    wasDishonestElaboration: z.string().nullable().optional(),
    promptlyAdmittedWrongElaboration: z.string().nullable().optional(),
    owesApologyElaboration: z.string().nullable().optional(),
    actedFromFearElaboration: z.string().nullable().optional(),
    keptSomethingSecretElaboration: z.string().nullable().optional(),
    thoughtOfOthersElaboration: z.string().nullable().optional(),
    wasKindAndLovingElaboration: z.string().nullable().optional(),
    reachedOutToRecoveryElaboration: z.string().nullable().optional(),
    connectedWithHigherPowerElaboration: z.string().nullable().optional(),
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
