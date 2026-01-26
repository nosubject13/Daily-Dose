import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, registerAuthRoutes } from "./auth";
import { insertDailyEntrySchema, insertEmergencyResponseSchema } from "@shared/schema";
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

interface SPADContent {
  date: string;
  title: string;
  quote: string;
  source: string;
  reading: string;
  reflection: string;
}

async function fetchSPAD(): Promise<SPADContent | null> {
  try {
    const response = await fetch('https://www.spadna.org/');
    const html = await response.text();
    
    // SPAD structure extraction
    const dateMatch = html.match(/<h2[^>]*>([^<]+)<\/h2>/i);
    const titleMatch = html.match(/<h1[^>]*>([^<]+)<\/h1>/i);
    
    const quoteMatch = html.match(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/i);
    const sourceMatch = html.match(/<cite[^>]*>([\s\S]*?)<\/cite>/i) || html.match(/<p class="source"[^>]*>([\s\S]*?)<\/p>/i);
    
    // Find the reading content
    // Based on the web_fetch results, the reading is often between the quote/source and the separator (———)
    const readingSeparator = '———';
    const readingSeparatorIndex = html.indexOf(readingSeparator);
    const justForTodayIndex = html.indexOf('Just for today:');
    
    let reading = "";
    if (readingSeparatorIndex !== -1) {
      // Content before the separator
      const readingStart = sourceMatch ? html.indexOf(sourceMatch[0]) + sourceMatch[0].length : html.indexOf('</h1>') + 5;
      reading = html.substring(readingStart, readingSeparatorIndex);
    } else if (justForTodayIndex !== -1) {
      const readingStart = sourceMatch ? html.indexOf(sourceMatch[0]) + sourceMatch[0].length : html.indexOf('</h1>') + 5;
      reading = html.substring(readingStart, justForTodayIndex);
    }

    const jftMatch = html.match(/Just for today:([\s\S]*?)(?:<\/p>|<div>|———|$)/i) || 
                   html.match(/———[\s\S]*?———[\s\S]*?([\s\S]*?)(?:<\/p>|<div>|$)/i) ||
                   html.match(/Regardless of the circumstances[\s\S]*?today/i);

    const clean = (text: string) => text
      ?.replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/[ \t]+/g, ' ')
      .replace(/———/g, '')
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .join('\n\n')
      .trim() || "";

    // If the regex didn't catch the full "Just for today" reflection, try a fallback for that specific line
    let justForToday = clean(jftMatch?.[0] || "");
    if (!justForToday.toLowerCase().includes("regardless of the circumstances") && html.includes("Regardless of the circumstances")) {
      const fallbackMatch = html.match(/Regardless of the circumstances[\s\S]*?today/i);
      if (fallbackMatch) {
        justForToday = clean(fallbackMatch[0]);
      }
    }

    // Remove copyright information if it accidentally got captured
    const removeCopyright = (text: string) => text
      .replace(/Copyright\s*\(c\)[\s\S]*?Rights\s*Reserved/gi, '')
      .replace(/Copyright\s*©[\s\S]*?Rights\s*Reserved/gi, '')
      .replace(/\[Copyright[\s\S]*?\]\(https:\/\/www\.na\.org\/\)/gi, '')
      .replace(/—+\s*—+/g, '') // Remove long horizontal separators
      .trim();

    return {
      date: dateMatch?.[1]?.trim() || "",
      title: titleMatch?.[1]?.trim() || "",
      quote: clean(quoteMatch?.[1] || ""),
      source: clean(sourceMatch?.[1] || ""),
      reading: removeCopyright(clean(reading)),
      reflection: removeCopyright(justForToday),
    };
  } catch (error) {
    console.error("Error fetching SPAD:", error);
    return null;
  }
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
    
    const readingStartIndex = html.indexOf('Basic Text, p');
    const readingEndIndex = html.indexOf('<b>Just for Today:');
    let reading = "";
    if (readingStartIndex !== -1 && readingEndIndex !== -1) {
      // Find the end of the source line (Basic Text, p. XX)
      const afterSource = html.indexOf('<br>', readingStartIndex);
      if (afterSource !== -1) {
        reading = html.substring(afterSource, readingEndIndex);
      } else {
        reading = html.substring(readingStartIndex, readingEndIndex);
      }
    }
    
    const jftMatch = html.match(/<b>Just for Today:\s*<\/b>([^<]+)/);
    
    reading = reading
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/?i>/gi, '')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/[ \t]+/g, ' ')
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .join('\n\n')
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
    const lastEntryDate = entries.length > 0 && entries[0].entryDate ? 
      (typeof entries[0].entryDate === 'string' ? entries[0].entryDate : (entries[0].entryDate as Date).toISOString().split('T')[0]) 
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

  app.get("/api/spad", async (req, res) => {
    try {
      const content = await fetchSPAD();
      if (!content) {
        return res.status(503).json({ message: "Unable to fetch daily meditation" });
      }
      res.json(content);
    } catch (error) {
      console.error("Error in /api/spad:", error);
      res.status(500).json({ message: "Failed to fetch daily meditation" });
    }
  });

  app.get("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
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
      const userId = req.session.userId;
      const { sobrietyDate } = req.body;
      
      if (sobrietyDate) {
        const dateObj = new Date(sobrietyDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (dateObj > today) {
          return res.status(400).json({ message: "Clean date cannot be in the future" });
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
      const userId = req.session.userId;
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
      const userId = req.session.userId;
      const entries = await storage.getEntries(userId);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching entries:", error);
      res.status(500).json({ message: "Failed to fetch entries" });
    }
  });

  app.get("/api/entries/:date", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { date } = req.params;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({ message: "Invalid date format. Use YYYY-MM-DD." });
      }
      const entry = await storage.getEntry(userId, date);
      if (!entry) {
        return res.status(404).json({ message: "Entry not found" });
      }
      res.json(entry);
    } catch (error) {
      console.error("Error fetching entry:", error);
      res.status(500).json({ message: "Failed to fetch entry" });
    }
  });

  const createEntrySchema = z.object({
    entryDate: z.string(),
    wasResentful: z.boolean().nullable().optional(),
    wasDishonest: z.boolean().nullable().optional(),
    promptlyAdmittedWrong: z.boolean().nullable().optional(),
    owesApology: z.boolean().nullable().optional(),
    actedFromFear: z.boolean().nullable().optional(),
    keptSomethingSecret: z.boolean().nullable().optional(),
    thoughtOfOthers: z.boolean().nullable().optional(),
    wasKindAndLoving: z.boolean().nullable().optional(),
    reachedOutToRecovery: z.boolean().nullable().optional(),
    connectedWithHigherPower: z.boolean().nullable().optional(),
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
    amICleanToday: z.boolean().nullable().optional(),
    amICleanTodayElaboration: z.string().nullable().optional(),
    actedDifferently: z.string().nullable().optional(),
    diseaseRunLife: z.boolean().nullable().optional(),
    diseaseRunLifeElaboration: z.string().nullable().optional(),
    wishHadNotDone: z.string().nullable().optional(),
    leftUndone: z.string().nullable().optional(),
    goodToMyself: z.boolean().nullable().optional(),
    goodToMyselfElaboration: z.string().nullable().optional(),
    wasTodayGoodDay: z.boolean().nullable().optional(),
    wasTodayGoodDayElaboration: z.string().nullable().optional(),
    wasIHappy: z.boolean().nullable().optional(),
    wasIHappyElaboration: z.string().nullable().optional(),
    wasISerene: z.boolean().nullable().optional(),
    wasISereneElaboration: z.string().nullable().optional(),
    talkToSponsor: z.boolean().nullable().optional(),
    talkToSponsorElaboration: z.string().nullable().optional(),
    attendMeeting: z.boolean().nullable().optional(),
    attendMeetingElaboration: z.string().nullable().optional(),
    sharedExperiences: z.boolean().nullable().optional(),
    sharedExperiencesElaboration: z.string().nullable().optional(),
    peopleITrust: z.string().nullable().optional(),
    whoHasTrustInMe: z.string().nullable().optional(),
    readLiterature: z.boolean().nullable().optional(),
    readLiteratureElaboration: z.string().nullable().optional(),
    stepsConsciouslyWorked: z.string().nullable().optional(),
    admitPowerlessness: z.boolean().nullable().optional(),
    admitPowerlessnessElaboration: z.string().nullable().optional(),
    trustHigherPower: z.boolean().nullable().optional(),
    trustHigherPowerElaboration: z.string().nullable().optional(),
    learnedAboutMyself: z.string().nullable().optional(),
    makeAmends: z.boolean().nullable().optional(),
    makeAmendsElaboration: z.string().nullable().optional(),
    oweAnyAmends: z.boolean().nullable().optional(),
    oweAnyAmendsElaboration: z.string().nullable().optional(),
    admitFault: z.boolean().nullable().optional(),
    admitFaultElaboration: z.string().nullable().optional(),
    worryYesterdayTomorrow: z.boolean().nullable().optional(),
    worryYesterdayTomorrowElaboration: z.string().nullable().optional(),
    acceptMyself: z.boolean().nullable().optional(),
    acceptMyselfElaboration: z.string().nullable().optional(),
    partOfHumanity: z.boolean().nullable().optional(),
    partOfHumanityElaboration: z.string().nullable().optional(),
    becomeObsessed: z.boolean().nullable().optional(),
    becomeObsessedElaboration: z.string().nullable().optional(),
    gratefulFor: z.string().nullable().optional(),
    causeHarm: z.boolean().nullable().optional(),
    causeHarmElaboration: z.string().nullable().optional(),
    willingToChange: z.boolean().nullable().optional(),
    willingToChangeElaboration: z.string().nullable().optional(),
    prayOrMeditate: z.boolean().nullable().optional(),
    prayOrMeditateElaboration: z.string().nullable().optional(),
    prayerEffect: z.string().nullable().optional(),
    spiritualPrinciplesPracticed: z.string().nullable().optional(),
    mostImportantStayClean: z.boolean().nullable().optional(),
    mostImportantStayCleanElaboration: z.string().nullable().optional(),
    giveOfMyself: z.boolean().nullable().optional(),
    giveOfMyselfElaboration: z.string().nullable().optional(),
    fearInLife: z.boolean().nullable().optional(),
    fearInLifeElaboration: z.string().nullable().optional(),
    intenseJoyOrPain: z.boolean().nullable().optional(),
    intenseJoyOrPainElaboration: z.string().nullable().optional(),
    callOrVisitSomeone: z.boolean().nullable().optional(),
    callOrVisitSomeoneElaboration: z.string().nullable().optional(),
    prayWellbeingOthers: z.boolean().nullable().optional(),
    prayWellbeingOthersElaboration: z.string().nullable().optional(),
    peacefulToday: z.boolean().nullable().optional(),
    peacefulTodayElaboration: z.string().nullable().optional(),
    rememberChoice: z.boolean().nullable().optional(),
    rememberChoiceElaboration: z.string().nullable().optional(),
    notes: z.string().nullable().optional(),
  });

  const updateEntrySchema = createEntrySchema.partial().extend({
    entryDate: z.string(),
  });

  app.post("/api/entries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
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
      const userId = req.session.userId;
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

  app.get("/api/gratitude/today", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const today = new Date().toISOString().split('T')[0];
      const entry = await storage.getGratitudeEntry(userId, today);
      res.json(entry || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch gratitude entry" });
    }
  });

  app.post("/api/gratitude", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const entry = await storage.createGratitudeEntry({ ...req.body, userId });
      await updateStreakForUser(userId);
      res.status(201).json(entry);
    } catch (error) {
      res.status(500).json({ message: "Failed to create gratitude entry" });
    }
  });

  app.get("/api/morning/today", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const today = new Date().toISOString().split('T')[0];
      const checkin = await storage.getMorningCheckin(userId, today);
      res.json(checkin || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch morning checkin" });
    }
  });

  app.post("/api/morning", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const checkin = await storage.createMorningCheckin({ ...req.body, userId });
      await updateStreakForUser(userId);
      res.status(201).json(checkin);
    } catch (error) {
      res.status(500).json({ message: "Failed to create morning checkin" });
    }
  });

  app.get("/api/spot/meetings-count", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const count = await storage.getMeetingsCountLast30Days(userId);
      res.json({ count });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch meetings count" });
    }
  });

  app.get("/api/spot/today", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const today = new Date().toISOString().split('T')[0];
      const checkin = await storage.getSpotCheckin(userId, today);
      res.json(checkin || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch spot checkin" });
    }
  });

  app.post("/api/spot", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const checkin = await storage.createSpotCheckin({ ...req.body, userId });
      await updateStreakForUser(userId);
      res.status(201).json(checkin);
    } catch (error) {
      res.status(500).json({ message: "Failed to create spot checkin" });
    }
  });

  const emergencyBodySchema = insertEmergencyResponseSchema.omit({ userId: true, entryDate: true });

  app.post("/api/emergency-response", isAuthenticated, async (req: any, res) => {
    try {
      const parsed = emergencyBodySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid request body", errors: parsed.error.errors });
      }
      
      const userId = req.session.userId;
      const today = new Date().toISOString().split('T')[0];
      const response = await storage.createEmergencyResponse({ 
        ...parsed.data, 
        userId,
        entryDate: today 
      });
      res.status(201).json(response);
    } catch (error) {
      console.error("Error creating emergency response:", error);
      res.status(500).json({ message: "Failed to create emergency response" });
    }
  });

  app.get("/api/emergency-responses", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const responses = await storage.getEmergencyResponses(userId);
      res.json(responses);
    } catch (error) {
      console.error("Error fetching emergency responses:", error);
      res.status(500).json({ message: "Failed to fetch emergency responses" });
    }
  });

  app.get("/api/emergency-response/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { id } = req.params;
      const response = await storage.getEmergencyResponseById(id, userId);
      if (!response) {
        return res.status(404).json({ message: "Response not found" });
      }
      res.json(response);
    } catch (error) {
      console.error("Error fetching emergency response:", error);
      res.status(500).json({ message: "Failed to fetch emergency response" });
    }
  });

  return httpServer;
}
