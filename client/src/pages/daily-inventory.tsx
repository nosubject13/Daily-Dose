import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertDailyEntrySchema, type DailyEntry, type UserProfile } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, Copy, Mail, Check, History, PenLine } from "lucide-react";
import { useLocation } from "wouter";
import inventoryChecklistIcon from "@/assets/icons/inventory-checklist-3d.png";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useState, useEffect } from "react";
import { StreakDisplay } from "@/components/streak-display";
import { Skeleton } from "@/components/ui/skeleton";
import { UserHeader } from "@/components/user-header";

const clientDailyEntrySchema = insertDailyEntrySchema.omit({ userId: true });

const inventoryQuestions = [
  { id: "amICleanToday", label: "Am I clean today?", type: "boolean" },
  { id: "actedDifferently", label: "How have I acted differently?", type: "text" },
  { id: "diseaseRunLife", label: "Did my disease run my life today?", type: "boolean", elaborationLabel: "If so, how?" },
  { id: "wishHadNotDone", label: "What did I do today that I wish I had not done?", type: "text" },
  { id: "leftUndone", label: "What have I left undone that I wish I had done?", type: "text" },
  { id: "goodToMyself", label: "Was I good to myself today?", type: "boolean", elaborationLabel: "How?" },
  { id: "wasTodayGoodDay", label: "Was today a good day?", type: "boolean" },
  { id: "wasIHappy", label: "Was I happy?", type: "boolean" },
  { id: "wasISerene", label: "Was I serene?", type: "boolean" },
  { id: "talkToSponsor", label: "Did I talk to my sponsor today?", type: "boolean" },
  { id: "attendMeeting", label: "Did I attend a meeting today?", type: "boolean", elaborationLabel: "Where?" },
  { id: "sharedExperiences", label: "Did I share my experiences, strengths, and hopes?", type: "boolean" },
  { id: "peopleITrust", label: "Who are the people in my life that I trust today?", type: "text" },
  { id: "whoHasTrustInMe", label: "Who has trust in me today?", type: "text" },
  { id: "readLiterature", label: "Did I read from our literature today?", type: "boolean" },
  { id: "stepsConsciouslyWorked", label: "What steps did I consciously work?", type: "text" },
  { id: "admitPowerlessness", label: "Did I admit my powerlessness today?", type: "boolean" },
  { id: "trustHigherPower", label: "Was I able to put my trust in my Higher Power today?", type: "boolean" },
  { id: "learnedAboutMyself", label: "What did I learn about myself today?", type: "text" },
  { id: "makeAmends", label: "Did I make any amends today?", type: "boolean" },
  { id: "oweAnyAmends", label: "Do I owe any?", type: "boolean" },
  { id: "admitFault", label: "Did I admit fault to anyone today?", type: "boolean" },
  { id: "worryYesterdayTomorrow", label: "Did I worry about yesterday or tomorrow?", type: "boolean" },
  { id: "acceptMyself", label: "Can I accept myself as I am today?", type: "boolean" },
  { id: "partOfHumanity", label: "Did I feel like I was a part of humanity today?", type: "boolean" },
  { id: "becomeObsessed", label: "Did I allow myself to become obsessed by anything today?", type: "boolean" },
  { id: "gratefulFor", label: "What has God given me to be grateful for today?", type: "text" },
  { id: "causeHarm", label: "Have I done anything to cause harm to myself or to another today?", type: "boolean", elaborationLabel: "If so, what?" },
  { id: "willingToChange", label: "Am I willing to change today?", type: "boolean" },
  { id: "prayOrMeditate", label: "Did I pray or meditate today?", type: "boolean" },
  { id: "prayerEffect", label: "How did this affect my life?", type: "text" },
  { id: "spiritualPrinciplesPracticed", label: "What spiritual principles have I been able to practice in my life today?", type: "text" },
  { id: "mostImportantStayClean", label: "Was the most important thing in my life today staying clean?", type: "boolean" },
  { id: "giveOfMyself", label: "Have I given of myself today without expecting anything in return?", type: "boolean" },
  { id: "fearInLife", label: "Was there fear in my life today?", type: "boolean" },
  { id: "intenseJoyOrPain", label: "Did I feel intense joy or pain?", type: "boolean" },
  { id: "callOrVisitSomeone", label: "Did I call or visit someone in the program today?", type: "boolean" },
  { id: "prayWellbeingOthers", label: "Did I pray for the well-being of another today?", type: "boolean" },
  { id: "peacefulToday", label: "Have I been peaceful today?", type: "boolean" },
  { id: "rememberChoice", label: "Did I consciously remember that I have a choice today?", type: "boolean" },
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

interface SavedViewProps {
  entry: DailyEntry;
  onNewEntry: () => void;
}

function SavedView({ entry, onNewEntry }: SavedViewProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = formatEntryText(entry);
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast({
      title: "Copied to clipboard",
      description: "Your inventory has been copied.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEmail = () => {
    const text = formatEntryText(entry);
    const subject = encodeURIComponent(`10th Step Inventory - ${new Date(entry.entryDate).toLocaleDateString()}`);
    const body = encodeURIComponent(text);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      <UserHeader />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button
          variant="ghost"
          onClick={() => setLocation("/")}
          className="mb-6 gap-2"
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Button>

        <Card className="glass-card border-0 shadow-lg">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-lg" style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}>
                <img src={inventoryChecklistIcon} alt="10th Step Inventory" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-2xl font-semibold">Inventory Saved</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {new Date(entry.entryDate).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-wrap gap-2">
              <Button onClick={handleCopy} variant="outline" className="gap-2" data-testid="button-copy">
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copied!" : "Copy Text"}
              </Button>
              <Button onClick={handleEmail} variant="outline" className="gap-2" data-testid="button-email">
                <Mail className="w-4 h-4" />
                Email Inventory
              </Button>
              <Button onClick={() => setLocation("/inventory-history")} variant="outline" className="gap-2" data-testid="button-history">
                <History className="w-4 h-4" />
                View History
              </Button>
              <Button onClick={onNewEntry} variant="outline" className="gap-2" data-testid="button-new-entry">
                <PenLine className="w-4 h-4" />
                Edit Entry
              </Button>
            </div>

            <div className="space-y-6 pt-4">
              {inventoryQuestions.map((q) => {
                const key = q.id as keyof DailyEntry;
                const value = entry[key];
                const elaborationKey = `${q.id}Elaboration` as keyof DailyEntry;
                const elaboration = entry[elaborationKey];
                
                if (value === null || value === undefined || value === '') return null;
                
                const displayValue = typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value;
                
                return (
                  <div key={q.id} className="space-y-2">
                    <p className="font-medium">{q.label}</p>
                    <div className="p-4 rounded-lg bg-muted/30">
                      <p className="whitespace-pre-wrap">{displayValue}</p>
                      {elaboration && (
                        <p className="mt-2 text-sm text-muted-foreground italic border-l-2 border-muted pl-3">{elaboration}</p>
                      )}
                    </div>
                  </div>
                );
              })}
              {entry.notes && (
                <div className="space-y-2 pt-4 border-t">
                  <p className="font-medium">Notes</p>
                  <div className="p-4 rounded-lg bg-muted/30">
                    <p className="whitespace-pre-wrap">{entry.notes}</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default function DailyInventoryPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [savedEntry, setSavedEntry] = useState<DailyEntry | null>(null);
  const today = new Date().toISOString().split('T')[0];

  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  const { data: existingEntry, isLoading: entryLoading } = useQuery<DailyEntry | null>({
    queryKey: ["/api/entries/today"],
  });

  const form = useForm({
    resolver: zodResolver(clientDailyEntrySchema),
    defaultValues: {
      entryDate: today,
      notes: "",
      ...inventoryQuestions.reduce((acc, q) => {
        if (q.type === 'boolean') acc[q.id as keyof typeof acc] = null as any;
        acc[`${q.id}Elaboration` as keyof typeof acc] = "";
        return acc;
      }, {} as any)
    }
  });

  useEffect(() => {
    if (existingEntry) {
      const formData: any = { entryDate: today };
      inventoryQuestions.forEach((q) => {
        const key = q.id as keyof DailyEntry;
        const elaborationKey = `${q.id}Elaboration` as keyof DailyEntry;
        formData[key] = existingEntry[key] ?? null;
        formData[elaborationKey] = existingEntry[elaborationKey] ?? "";
      });
      formData.notes = existingEntry.notes ?? "";
      form.reset(formData);
    }
  }, [existingEntry, form, today]);

  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const method = existingEntry ? "PATCH" : "POST";
      const res = await apiRequest(method, "/api/entries", values);
      return res.json();
    },
    onSuccess: (data: DailyEntry) => {
      queryClient.invalidateQueries({ queryKey: ["/api/entries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/entries/today"] });
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      toast({ title: "Inventory Saved", description: "Your daily inventory has been recorded." });
      setSavedEntry(data);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const handleNewEntry = () => {
    setSavedEntry(null);
  };

  if (savedEntry) {
    return <SavedView entry={savedEntry} onNewEntry={handleNewEntry} />;
  }

  if (entryLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30 pb-8">
        <UserHeader />
        <main className="max-w-2xl mx-auto px-4 pt-8 space-y-6">
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30 pb-8">
      <UserHeader />
      <main className="max-w-2xl mx-auto px-4 pt-8 space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => setLocation("/")} className="gap-2" data-testid="button-back">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Button>
          <Button variant="ghost" onClick={() => setLocation("/inventory-history")} className="gap-2" data-testid="button-view-history">
            <History className="w-4 h-4" /> View History
          </Button>
        </div>

        {profileLoading ? (
          <Skeleton className="h-24 w-full rounded-2xl" />
        ) : (
          <StreakDisplay
            currentStreak={profile?.currentStreak || 0}
            longestStreak={profile?.longestStreak || 0}
          />
        )}

        <Card className="glass-card border-0 shadow-lg overflow-hidden">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-lg" style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}>
                <img src={inventoryChecklistIcon} alt="10th Step Inventory" className="w-full h-full object-cover" />
              </div>
              <CardTitle className="text-2xl font-semibold">10th Step Inventory</CardTitle>
            </div>
            <p className="text-muted-foreground italic leading-relaxed">Dear God, show me what I have done right and wrong today. Show me how I can better live and serve your will tomorrow.</p>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-8">
                {inventoryQuestions.map((q) => (
                  <div key={q.id} className="space-y-4 border-b border-border/50 pb-6 last:border-0">
                    {q.type === 'boolean' ? (
                      <div className="space-y-4">
                        <FormField
                          control={form.control}
                          name={q.id as any}
                          render={({ field }) => (
                            <FormItem className="space-y-3">
                              <FormLabel className="text-base">{q.label}</FormLabel>
                              <FormControl>
                                <RadioGroup
                                  onValueChange={(val) => field.onChange(val === "true")}
                                  value={field.value === true ? "true" : field.value === false ? "false" : undefined}
                                  className="flex gap-4"
                                  data-testid={`radio-${q.id}`}
                                >
                                  <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="true" data-testid={`radio-${q.id}-yes`} />
                                    </FormControl>
                                    <FormLabel className="font-normal">Yes</FormLabel>
                                  </FormItem>
                                  <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="false" data-testid={`radio-${q.id}-no`} />
                                    </FormControl>
                                    <FormLabel className="font-normal">No</FormLabel>
                                  </FormItem>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <Collapsible 
                          open={openSections[q.id]} 
                          onOpenChange={(open) => setOpenSections(prev => ({ ...prev, [q.id]: open }))}
                        >
                          <CollapsibleTrigger asChild>
                            <Button variant="ghost" size="sm" className="p-0 h-auto text-xs text-muted-foreground" data-testid={`button-toggle-${q.id}`}>
                              {openSections[q.id] ? "Hide reflection" : "Add reflection/details..."}
                            </Button>
                          </CollapsibleTrigger>
                          <CollapsibleContent className="pt-2">
                            <FormField
                              control={form.control}
                              name={`${q.id}Elaboration` as any}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-xs">{q.elaborationLabel || "Details"}</FormLabel>
                                  <FormControl>
                                    <Textarea {...field} className="min-h-[80px]" data-testid={`input-${q.id}-elaboration`} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </CollapsibleContent>
                        </Collapsible>
                      </div>
                    ) : (
                      <FormField
                        control={form.control}
                        name={q.id as any}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-base">{q.label}</FormLabel>
                            <FormControl>
                              <Textarea {...field} value={field.value ?? ""} className="min-h-[100px]" data-testid={`input-${q.id}`} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>
                ))}

                <div className="space-y-4 pt-4">
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg font-semibold">NOTES</FormLabel>
                        <FormControl>
                          <Textarea {...field} className="min-h-[150px]" data-testid="input-notes" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button type="submit" className="w-full btn-glow" disabled={mutation.isPending} data-testid="button-submit-inventory">
                  {mutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving Inventory...
                    </>
                  ) : (
                    existingEntry ? "Update Daily Inventory" : "Save Daily Inventory"
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
