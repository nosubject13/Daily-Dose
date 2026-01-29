import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowLeft, Calendar, Check, X, ChevronDown, ChevronUp, FileText, AlertCircle } from "lucide-react";
import { useState } from "react";
import logoImage from "@assets/dailydoese_1769021877535.jpg";
import morningIcon from "@/assets/icons/morning-sunrise-3d.png";
import gratitudeIcon from "@/assets/icons/gratitude-heart-3d.png";
import nightlyIcon from "@/assets/icons/nightly-moon-3d.png";
import inventoryIcon from "@/assets/icons/inventory-checklist-3d.png";
import emergencyIcon from "@/assets/icons/emergency-response-3d.png";

type HistoryType = "morning" | "gratitude" | "nightly" | "inventory" | "emergency";

interface QuestionConfig {
  id: string;
  label: string;
  type: "boolean" | "text" | "number";
}

const historyConfig: Record<HistoryType, { 
  title: string; 
  icon: string; 
  apiPath: string;
  questions: QuestionConfig[];
  gradient: string;
}> = {
  morning: {
    title: "Morning Check-In",
    icon: morningIcon,
    apiPath: "/api/history/morning",
    gradient: "from-amber-500/20 to-orange-500/20",
    questions: [
      { id: "recoveryPlan", label: "What will I do for my recovery today?", type: "text" },
      { id: "focusedOnClean", label: "Am I focused on staying clean just for today?", type: "boolean" },
      { id: "askForGuidance", label: "Did I ask for guidance from a Higher Power?", type: "boolean" },
      { id: "willingStayClean", label: "Am I willing to do whatever it takes to stay clean?", type: "boolean" },
      { id: "actSelfless", label: "How will I act selflessly today?", type: "text" },
    ],
  },
  gratitude: {
    title: "Gratitude List",
    icon: gratitudeIcon,
    apiPath: "/api/history/gratitude",
    gradient: "from-rose-500/20 to-pink-500/20",
    questions: [
      { id: "item1", label: "Gratitude Item 1", type: "text" },
      { id: "item2", label: "Gratitude Item 2", type: "text" },
      { id: "item3", label: "Gratitude Item 3", type: "text" },
      { id: "item4", label: "Gratitude Item 4", type: "text" },
      { id: "item5", label: "Gratitude Item 5", type: "text" },
    ],
  },
  nightly: {
    title: "Nightly Check-In",
    icon: nightlyIcon,
    apiPath: "/api/history/nightly",
    gradient: "from-indigo-500/20 to-purple-500/20",
    questions: [
      { id: "wasIClean", label: "Was I clean today?", type: "boolean" },
      { id: "gratefulToBeAlive", label: "Am I grateful to be alive?", type: "boolean" },
      { id: "oweAmends", label: "Do I owe amends?", type: "boolean" },
      { id: "didIObsess", label: "Did I obsess today?", type: "boolean" },
      { id: "focusedOnPresent", label: "Was I focused on the present?", type: "boolean" },
      { id: "lostSpiritualPerspective", label: "Did I lose spiritual perspective today?", type: "boolean" },
      { id: "holdingResentments", label: "Am I holding on to resentments?", type: "boolean" },
      { id: "meetingsAttended", label: "How many meetings did I attend today?", type: "number" },
    ],
  },
  inventory: {
    title: "10th Step Inventory",
    icon: inventoryIcon,
    apiPath: "/api/history/inventory",
    gradient: "from-emerald-500/20 to-teal-500/20",
    questions: [
      { id: "amICleanToday", label: "Am I clean today?", type: "boolean" },
      { id: "diseaseRunLife", label: "Did my disease run my life today?", type: "boolean" },
      { id: "goodToMyself", label: "Was I good to myself today?", type: "boolean" },
      { id: "wasTodayGoodDay", label: "Was today a good day?", type: "boolean" },
      { id: "wasIHappy", label: "Was I happy today?", type: "boolean" },
      { id: "wasISerene", label: "Was I serene today?", type: "boolean" },
      { id: "talkToSponsor", label: "Did I talk to my sponsor?", type: "boolean" },
      { id: "attendMeeting", label: "Did I attend a meeting?", type: "boolean" },
      { id: "sharedExperiences", label: "Did I share my experiences?", type: "boolean" },
      { id: "readLiterature", label: "Did I read recovery literature?", type: "boolean" },
      { id: "admitPowerlessness", label: "Did I admit powerlessness?", type: "boolean" },
      { id: "trustHigherPower", label: "Did I trust a Higher Power?", type: "boolean" },
      { id: "makeAmends", label: "Did I make amends?", type: "boolean" },
      { id: "oweAnyAmends", label: "Do I owe any amends?", type: "boolean" },
      { id: "admitFault", label: "Did I admit when I was wrong?", type: "boolean" },
      { id: "worryYesterdayTomorrow", label: "Did I worry about yesterday or tomorrow?", type: "boolean" },
      { id: "acceptMyself", label: "Did I accept myself?", type: "boolean" },
      { id: "partOfHumanity", label: "Did I feel part of humanity?", type: "boolean" },
      { id: "becomeObsessed", label: "Did I become obsessed?", type: "boolean" },
      { id: "causeHarm", label: "Did I cause harm?", type: "boolean" },
      { id: "willingToChange", label: "Am I willing to change?", type: "boolean" },
      { id: "prayOrMeditate", label: "Did I pray or meditate?", type: "boolean" },
      { id: "mostImportantStayClean", label: "Is staying clean the most important thing?", type: "boolean" },
      { id: "giveOfMyself", label: "Did I give of myself?", type: "boolean" },
      { id: "fearInLife", label: "Did I have fear in my life?", type: "boolean" },
      { id: "intenseJoyOrPain", label: "Did I experience intense joy or pain?", type: "boolean" },
      { id: "callOrVisitSomeone", label: "Did I call or visit someone?", type: "boolean" },
      { id: "prayWellbeingOthers", label: "Did I pray for the wellbeing of others?", type: "boolean" },
      { id: "peacefulToday", label: "Was I peaceful today?", type: "boolean" },
      { id: "rememberChoice", label: "Did I remember I have a choice?", type: "boolean" },
      { id: "notes", label: "Additional Notes", type: "text" },
    ],
  },
  emergency: {
    title: "4th Step Emergency",
    icon: emergencyIcon,
    apiPath: "/api/history/emergency",
    gradient: "from-red-500/20 to-rose-500/20",
    questions: [
      { id: "whatHappened", label: "What happened?", type: "text" },
      { id: "currentFeelings", label: "What am I feeling right now?", type: "text" },
      { id: "partThreatened", label: "What part of self feels threatened?", type: "text" },
      { id: "dishonestFearfulSelfCentered", label: "Where am I being dishonest, fearful, or self-centered?", type: "text" },
      { id: "myPartNotMyPart", label: "What is my part vs. not my part?", type: "text" },
      { id: "surrenderLooksLike", label: "What does surrender look like?", type: "text" },
      { id: "recoveryAction", label: "What recovery action can I take?", type: "text" },
    ],
  },
};

interface HistoryDetailProps {
  type: HistoryType;
}

export function HistoryDetail({ type }: HistoryDetailProps) {
  const config = historyConfig[type];
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

  const { data: entries, isLoading, isError } = useQuery<any[]>({
    queryKey: [config.apiPath],
  });

  const toggleExpanded = (id: number) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return {
      day: date.getDate(),
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      weekday: date.toLocaleDateString('en-US', { weekday: 'long' }),
      full: date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    };
  };

  const renderValue = (question: QuestionConfig, value: any) => {
    if (value === null || value === undefined) {
      return <span className="text-muted-foreground italic">Not answered</span>;
    }

    if (question.type === "boolean") {
      return (
        <div className="flex items-center gap-2">
          <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
            value ? 'bg-accent/20 text-accent' : 'bg-muted text-muted-foreground'
          }`}>
            {value ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
          </div>
          <span className={value ? 'text-accent font-medium' : 'text-muted-foreground'}>
            {value ? "Yes" : "No"}
          </span>
        </div>
      );
    }

    if (question.type === "number") {
      return <span className="font-medium">{value}</span>;
    }

    return <span className="text-foreground">{value}</span>;
  };

  const getAnsweredCount = (entry: any) => {
    let answered = 0;
    let total = config.questions.length;
    config.questions.forEach(q => {
      const value = entry[q.id];
      if (value !== null && value !== undefined && value !== "") {
        answered++;
      }
    });
    return { answered, total };
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-muted/50 via-background to-background">
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <div className="flex items-center gap-3">
              <Link href="/history">
                <Button variant="ghost" size="icon" data-testid="button-back-history">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <img src={logoImage} alt="Daily Dose" className="w-8 h-8 rounded-lg shadow-lg" />
              <span className="font-semibold text-lg">{config.title}</span>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <div className={`inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br ${config.gradient} mb-4`} data-testid={`icon-history-${type}`}>
            <img src={config.icon} alt={config.title} className="w-12 h-12 object-contain drop-shadow-lg" />
          </div>
          <h1 className="text-2xl font-bold mb-1" data-testid={`text-history-title-${type}`}>{config.title} History</h1>
          <p className="text-muted-foreground" data-testid="text-history-subtitle">Last 30 days of responses</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : isError ? (
          <Card className="border-0 bg-destructive/10">
            <CardContent className="py-12 text-center" data-testid="text-history-error">
              <AlertCircle className="w-12 h-12 mx-auto mb-4 text-destructive opacity-70" />
              <p className="text-lg font-medium mb-1">Unable to load history</p>
              <p className="text-muted-foreground">Please try again later</p>
            </CardContent>
          </Card>
        ) : !entries?.length ? (
          <Card className="border-0 bg-muted/30">
            <CardContent className="py-12 text-center">
              <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-lg font-medium mb-1">No entries yet</p>
              <p className="text-muted-foreground">Complete your first {config.title.toLowerCase()} to see it here</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {entries.map((entry: any) => {
              const isExpanded = expandedIds.has(entry.id);
              const dateInfo = formatDate(entry.entryDate);
              const { answered, total } = getAnsweredCount(entry);

              return (
                <Card key={entry.id} className="border-0 bg-card/50 backdrop-blur-sm overflow-visible" data-testid={`card-entry-${entry.id}`}>
                  <button
                    onClick={() => toggleExpanded(entry.id)}
                    className="w-full p-4 flex items-center justify-between gap-4 text-left hover-elevate rounded-lg"
                    data-testid={`button-entry-${entry.id}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-center min-w-[3rem]">
                        <p className="text-2xl font-bold" data-testid={`text-entry-day-${entry.id}`}>{dateInfo.day}</p>
                        <p className="text-xs text-muted-foreground uppercase">{dateInfo.month}</p>
                      </div>
                      <div>
                        <p className="font-medium" data-testid={`text-entry-weekday-${entry.id}`}>{dateInfo.weekday}</p>
                        <p className="text-sm text-muted-foreground" data-testid={`text-entry-count-${entry.id}`}>{answered}/{total} answered</p>
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-muted-foreground" data-testid={`icon-collapse-${entry.id}`} />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-muted-foreground" data-testid={`icon-expand-${entry.id}`} />
                    )}
                  </button>

                  {isExpanded && (
                    <CardContent className="pt-0 pb-4 px-4 border-t border-border/50" data-testid={`content-entry-${entry.id}`}>
                      <div className="space-y-4 pt-4">
                        {config.questions.map(q => {
                          const value = entry[q.id];
                          if (value === null || value === undefined || value === "") return null;
                          
                          return (
                            <div key={q.id} className="space-y-1" data-testid={`qa-${q.id}-${entry.id}`}>
                              <p className="text-sm text-muted-foreground">{q.label}</p>
                              <div className="pl-0">
                                {renderValue(q, value)}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        <div className="mt-8 text-center">
          <Link href="/history">
            <Button variant="outline" className="gap-2" data-testid="button-back-to-history-hub">
              <ArrowLeft className="w-4 h-4" />
              Back to History
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}

// Individual page exports
export function MorningHistory() {
  return <HistoryDetail type="morning" />;
}

export function GratitudeHistory() {
  return <HistoryDetail type="gratitude" />;
}

export function NightlyHistory() {
  return <HistoryDetail type="nightly" />;
}

export function InventoryHistory() {
  return <HistoryDetail type="inventory" />;
}

export function EmergencyHistory() {
  return <HistoryDetail type="emergency" />;
}
