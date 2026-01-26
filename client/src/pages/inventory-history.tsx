import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserHeader } from "@/components/user-header";
import { ArrowLeft, Copy, Mail, Check, ChevronDown, ChevronUp, PenLine, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import inventoryIcon from "@/assets/icons/inventory-checklist-3d.png";
import type { DailyEntry } from "@shared/schema";

const inventoryQuestions = [
  { id: "amICleanToday", label: "Am I clean today?" },
  { id: "actedDifferently", label: "How have I acted differently?" },
  { id: "diseaseRunLife", label: "Did my disease run my life today?" },
  { id: "wishHadNotDone", label: "What did I do today that I wish I had not done?" },
  { id: "leftUndone", label: "What have I left undone that I wish I had done?" },
  { id: "goodToMyself", label: "Was I good to myself today?" },
  { id: "wasTodayGoodDay", label: "Was today a good day?" },
  { id: "wasIHappy", label: "Was I happy?" },
  { id: "wasISerene", label: "Was I serene?" },
  { id: "talkToSponsor", label: "Did I talk to my sponsor today?" },
  { id: "attendMeeting", label: "Did I attend a meeting today?" },
  { id: "sharedExperiences", label: "Did I share my experiences, strengths, and hopes?" },
  { id: "peopleITrust", label: "Who are the people in my life that I trust today?" },
  { id: "whoHasTrustInMe", label: "Who has trust in me today?" },
  { id: "readLiterature", label: "Did I read from our literature today?" },
  { id: "stepsConsciouslyWorked", label: "What steps did I consciously work?" },
  { id: "admitPowerlessness", label: "Did I admit my powerlessness today?" },
  { id: "trustHigherPower", label: "Was I able to put my trust in my Higher Power today?" },
  { id: "learnedAboutMyself", label: "What did I learn about myself today?" },
  { id: "makeAmends", label: "Did I make any amends today?" },
  { id: "oweAnyAmends", label: "Do I owe any?" },
  { id: "admitFault", label: "Did I admit fault to anyone today?" },
  { id: "worryYesterdayTomorrow", label: "Did I worry about yesterday or tomorrow?" },
  { id: "acceptMyself", label: "Can I accept myself as I am today?" },
  { id: "partOfHumanity", label: "Did I feel like I was a part of humanity today?" },
  { id: "becomeObsessed", label: "Did I allow myself to become obsessed by anything today?" },
  { id: "gratefulFor", label: "What has God given me to be grateful for today?" },
  { id: "causeHarm", label: "Have I done anything to cause harm to myself or to another today?" },
  { id: "willingToChange", label: "Am I willing to change today?" },
  { id: "prayOrMeditate", label: "Did I pray or meditate today?" },
  { id: "prayerEffect", label: "How did this affect my life?" },
  { id: "spiritualPrinciplesPracticed", label: "What spiritual principles have I been able to practice in my life today?" },
  { id: "mostImportantStayClean", label: "Was the most important thing in my life today staying clean?" },
  { id: "giveOfMyself", label: "Have I given of myself today without expecting anything in return?" },
  { id: "fearInLife", label: "Was there fear in my life today?" },
  { id: "intenseJoyOrPain", label: "Did I feel intense joy or pain?" },
  { id: "callOrVisitSomeone", label: "Did I call or visit someone in the program today?" },
  { id: "prayWellbeingOthers", label: "Did I pray for the well-being of another today?" },
  { id: "peacefulToday", label: "Have I been peaceful today?" },
  { id: "rememberChoice", label: "Did I consciously remember that I have a choice today?" },
];

function formatEntryText(entry: DailyEntry): string {
  const date = new Date(entry.entryDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  let text = `10th Step Inventory - ${date}\n\n`;
  
  inventoryQuestions.forEach((q) => {
    const key = q.id as keyof DailyEntry;
    const value = entry[key];
    const elaborationKey = `${q.id}Elaboration` as keyof DailyEntry;
    const elaboration = entry[elaborationKey];
    
    if (value !== null && value !== undefined && value !== '') {
      const displayValue = typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value;
      text += `${q.label}\n${displayValue}\n`;
      if (elaboration) {
        text += `Details: ${elaboration}\n`;
      }
      text += '\n';
    }
  });
  
  if (entry.notes) {
    text += `NOTES\n${entry.notes}\n`;
  }
  
  return text;
}

function EntryCard({ entry }: { entry: DailyEntry }) {
  const { toast } = useToast();
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = formatEntryText(entry);
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast({
      title: "Copied to clipboard",
      description: "Inventory has been copied.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEmail = (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = formatEntryText(entry);
    const subject = encodeURIComponent(`10th Step Inventory - ${new Date(entry.entryDate).toLocaleDateString()}`);
    const body = encodeURIComponent(text);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const date = new Date(entry.entryDate);
  const formattedDate = date.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  const answeredCount = inventoryQuestions.filter((q) => {
    const key = q.id as keyof DailyEntry;
    const value = entry[key];
    return value !== null && value !== undefined && value !== '';
  }).length;

  return (
    <Card className="glass-card border-0 shadow-md hover-elevate transition-all">
      <CardHeader 
        className="cursor-pointer pb-3" 
        onClick={() => setExpanded(!expanded)}
        data-testid={`card-entry-${entry.entryDate}`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base font-medium">{formattedDate}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {answeredCount} of {inventoryQuestions.length} questions answered
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleCopy}
              data-testid={`button-copy-${entry.entryDate}`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleEmail}
              data-testid={`button-email-${entry.entryDate}`}
            >
              <Mail className="w-4 h-4" />
            </Button>
            {expanded ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
          </div>
        </div>
      </CardHeader>
      
      {expanded && (
        <CardContent className="pt-0 space-y-4">
          {inventoryQuestions.map((q) => {
            const key = q.id as keyof DailyEntry;
            const value = entry[key];
            const elaborationKey = `${q.id}Elaboration` as keyof DailyEntry;
            const elaboration = entry[elaborationKey];
            
            if (value === null || value === undefined || value === '') return null;
            
            const displayValue = typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value;
            
            return (
              <div key={q.id} className="space-y-1">
                <p className="text-sm font-medium">{q.label}</p>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{displayValue}</p>
                {elaboration && (
                  <p className="text-sm text-muted-foreground/80 italic pl-4 border-l-2 border-muted">{elaboration}</p>
                )}
              </div>
            );
          })}
          {entry.notes && (
            <div className="space-y-1 pt-4 border-t">
              <p className="text-sm font-medium">Notes</p>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{entry.notes}</p>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}

export default function InventoryHistoryPage() {
  const [, setLocation] = useLocation();

  const { data: entries, isLoading } = useQuery<DailyEntry[]>({
    queryKey: ["/api/entries"],
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      <UserHeader />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            className="gap-2"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
          <Button
            onClick={() => setLocation("/inventory")}
            className="gap-2"
            data-testid="button-new-entry"
          >
            <PenLine className="w-4 h-4" />
            New Inventory
          </Button>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-lg" style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}>
            <img src={inventoryIcon} alt="10th Step Inventory" className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">Inventory History</h1>
            <p className="text-muted-foreground">Your past 10th Step Inventories</p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="glass-card border-0 shadow-md animate-pulse">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-muted" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-muted rounded w-1/3" />
                      <div className="h-3 bg-muted rounded w-2/3" />
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : entries && entries.length > 0 ? (
          <div className="space-y-4">
            {entries.map((entry) => (
              <EntryCard key={entry.entryDate} entry={entry} />
            ))}
          </div>
        ) : (
          <Card className="glass-card border-0 shadow-md">
            <CardContent className="py-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground mb-4">No inventories yet</p>
              <Button onClick={() => setLocation("/inventory")} data-testid="button-first-entry">
                Create Your First Inventory
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
