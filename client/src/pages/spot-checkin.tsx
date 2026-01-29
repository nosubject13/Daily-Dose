import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertSpotCheckinSchema, type UserProfile } from "@shared/schema";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, Calendar } from "lucide-react";
import { useLocation } from "wouter";
import nightlyMoonIcon from "@/assets/icons/nightly-moon-3d.png";
import { StreakDisplay } from "@/components/streak-display";
import { Skeleton } from "@/components/ui/skeleton";
import { UserHeader } from "@/components/user-header";

const clientSpotCheckinSchema = insertSpotCheckinSchema.omit({ userId: true });

export default function SpotCheckinPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  const { data: meetingsData, isLoading: meetingsLoading } = useQuery<{ count: number }>({
    queryKey: ["/api/spot/meetings-count"],
  });

  const form = useForm({
    resolver: zodResolver(clientSpotCheckinSchema),
    defaultValues: {
      entryDate: new Date().toISOString().split('T')[0],
      wasIClean: null as any,
      gratefulToBeAlive: null as any,
      oweAmends: null as any,
      didIObsess: null as any,
      focusedOnPresent: null as any,
      lostSpiritualPerspective: null as any,
      holdingResentments: null as any,
      meetingsAttended: 0,
    }
  });

  const mutation = useMutation({
    mutationFn: async (values: any) => {
      return apiRequest("POST", "/api/spot", values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/spot/meetings-count"] });
      queryClient.invalidateQueries({ queryKey: ["/api/history/nightly"] });
      toast({ title: "Nightly Check-in Saved", description: "Your nightly check-in has been recorded." });
      setLocation("/history/nightly");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const questions = [
    { id: "wasIClean", label: "Was I clean today?", type: "boolean" },
    { id: "gratefulToBeAlive", label: "Am I grateful to be alive?", type: "boolean" },
    { id: "oweAmends", label: "Do I owe amends?", type: "boolean" },
    { id: "didIObsess", label: "Did I obsess today?", type: "boolean" },
    { id: "focusedOnPresent", label: "Was I focused on the present?", type: "boolean" },
    { id: "lostSpiritualPerspective", label: "Did I lose spiritual perspective today?", type: "boolean" },
    { id: "holdingResentments", label: "Am I holding on to resentments?", type: "boolean" },
    { id: "meetingsAttended", label: "How many meetings did I attend today?", type: "number" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30 pb-8">
      <UserHeader />
      <main className="max-w-2xl mx-auto px-4 pt-8 space-y-6 animate-fade-in">
        <Button variant="ghost" onClick={() => setLocation("/")} className="gap-2" data-testid="button-back">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Button>

        {profileLoading || meetingsLoading ? (
          <Skeleton className="h-24 w-full rounded-2xl" />
        ) : (
          <div className="space-y-4">
            <StreakDisplay
              currentStreak={profile?.currentStreak || 0}
              longestStreak={profile?.longestStreak || 0}
            />
            <Card className="glass-card border-0 shadow-sm" data-testid="card-meetings-count">
              <CardContent className="p-5 bg-gradient-to-br from-primary/10 to-transparent">
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Meetings (Last 30 Days)</span>
                    <p className="text-3xl font-bold text-foreground">{meetingsData?.count || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Card className="glass-card border-0 shadow-lg">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-lg" style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}>
                <img src={nightlyMoonIcon} alt="Nightly Check-in" className="w-full h-full object-cover" />
              </div>
              <CardTitle className="text-2xl font-semibold">Nightly Check-in</CardTitle>
            </div>
            <p className="text-muted-foreground leading-relaxed">End your day with a quick reflection on your recovery.</p>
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
                          ) : q.type === "number" ? (
                            <Input 
                              type="number" 
                              {...field} 
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              className="bg-muted/30 border-border/50 focus:bg-background transition-colors"
                              data-testid={`input-${q.id}`}
                            />
                          ) : (
                            <Textarea {...field} className="min-h-[100px] bg-muted/30 border-border/50 focus:bg-background transition-colors" data-testid={`input-${q.id}`} />
                          )}
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}

                <Button type="submit" className="w-full btn-glow" disabled={mutation.isPending} data-testid="button-submit-spot">
                  {mutation.isPending ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                  ) : (
                    "Save Nightly Check-in"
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