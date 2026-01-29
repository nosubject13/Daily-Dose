import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertMorningCheckinSchema, type UserProfile } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import morningSunriseIcon from "@/assets/icons/morning-sunrise-3d.png";
import { StreakDisplay } from "@/components/streak-display";
import { Skeleton } from "@/components/ui/skeleton";
import { UserHeader } from "@/components/user-header";

const clientMorningCheckinSchema = insertMorningCheckinSchema.omit({ userId: true });

export default function MorningCheckinPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  const form = useForm({
    resolver: zodResolver(clientMorningCheckinSchema),
    defaultValues: {
      entryDate: new Date().toISOString().split('T')[0],
      recoveryPlan: "",
      focusedOnClean: null as any,
      askForGuidance: null as any,
      willingStayClean: null as any,
      actSelfless: "",
    }
  });

  const mutation = useMutation({
    mutationFn: async (values: any) => {
      return apiRequest("POST", "/api/morning", values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/history/morning"] });
      toast({ title: "Check-in Saved", description: "Your morning check-in has been recorded." });
      setLocation("/history/morning");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const questions = [
    { id: "recoveryPlan", label: "What will I do for my recovery today?", type: "text" },
    { id: "focusedOnClean", label: "Am I focused on staying clean just for today?", type: "boolean" },
    { id: "askForGuidance", label: "Did I ask for guidance from a Higher Power?", type: "boolean" },
    { id: "willingStayClean", label: "Am I willing to do whatever it takes to stay clean?", type: "boolean" },
    { id: "actSelfless", label: "How will I act selflessly today?", type: "text" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30 pb-8">
      <UserHeader />
      <main className="max-w-2xl mx-auto px-4 pt-8 space-y-6 animate-fade-in">
        <Button variant="ghost" onClick={() => setLocation("/")} className="gap-2" data-testid="button-back">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Button>

        {profileLoading ? (
          <Skeleton className="h-24 w-full rounded-2xl" />
        ) : (
          <StreakDisplay
            currentStreak={profile?.currentStreak || 0}
            longestStreak={profile?.longestStreak || 0}
          />
        )}

        <Card className="glass-card border-0 shadow-lg">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-lg" style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}>
                <img src={morningSunriseIcon} alt="Morning Check-in" className="w-full h-full object-cover" />
              </div>
              <CardTitle className="text-2xl font-semibold">Morning Check-in</CardTitle>
            </div>
            <p className="text-muted-foreground leading-relaxed">Narcotics Anonymous morning reflections to focus on the day ahead.</p>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-8">
                {questions.map((q) => (
                  <FormField
                    key={q.id}
                    control={form.control}
                    name={q.id as any}
                    render={({ field }) => (
                      <FormItem className="space-y-3 pb-6 border-b border-border/50 last:border-0 last:pb-0">
                        <FormLabel className="text-base font-medium">{q.label}</FormLabel>
                        <FormControl>
                          {q.type === "boolean" ? (
                            <RadioGroup
                              onValueChange={(val) => field.onChange(val === "true")}
                              className="flex gap-4"
                              data-testid={`radio-${q.id}`}
                            >
                              <FormItem className="flex items-center space-x-2 space-y-0">
                                <FormControl><RadioGroupItem value="true" data-testid={`radio-${q.id}-yes`} /></FormControl>
                                <FormLabel className="font-normal">Yes</FormLabel>
                              </FormItem>
                              <FormItem className="flex items-center space-x-2 space-y-0">
                                <FormControl><RadioGroupItem value="false" data-testid={`radio-${q.id}-no`} /></FormControl>
                                <FormLabel className="font-normal">No</FormLabel>
                              </FormItem>
                            </RadioGroup>
                          ) : (
                            <Textarea {...field} className="min-h-[100px] bg-muted/30 border-border/50 focus:bg-background transition-colors" data-testid={`input-${q.id}`} />
                          )}
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}

                <Button type="submit" className="w-full btn-glow" disabled={mutation.isPending} data-testid="button-submit-morning">
                  {mutation.isPending ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                  ) : (
                    "Save Morning Check-in"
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