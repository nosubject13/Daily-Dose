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
import { Loader2, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { StreakDisplay } from "@/components/streak-display";
import { Skeleton } from "@/components/ui/skeleton";
import { UserHeader } from "@/components/user-header";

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
    resolver: zodResolver(insertSpotCheckinSchema),
    defaultValues: {
      entryDate: new Date().toISOString().split('T')[0],
      wasIClean: null as any,
      gratefulToBeAlive: null as any,
      oweAmends: null as any,
      didIObsess: null as any,
      focusedOnPresent: null as any,
      lostSpiritualPerspective: null as any,
      holdingResentments: null as any,
      doForOthers: "",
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
      toast({ title: "Spot Check Saved", description: "Your spot check-in has been recorded." });
      setLocation("/");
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
    { id: "doForOthers", label: "What will I do for others today?", type: "text" },
    { id: "meetingsAttended", label: "How many meetings did I attend today?", type: "number" },
  ];

  return (
    <div className="min-h-screen bg-background pb-8">
      <UserHeader />
      <main className="max-w-2xl mx-auto px-4 pt-8 space-y-6">
        <Button variant="ghost" onClick={() => setLocation("/")} className="gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Button>

        {profileLoading || meetingsLoading ? (
          <Skeleton className="h-20 w-full" />
        ) : (
          <div className="space-y-4">
            <StreakDisplay
              currentStreak={profile?.currentStreak || 0}
              longestStreak={profile?.longestStreak || 0}
            />
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">Meetings (Last 30 Days)</span>
                  <span className="text-2xl font-bold text-primary">{meetingsData?.count || 0}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Spot Check-in</CardTitle>
            <p className="text-muted-foreground italic">A quick reflection to center yourself throughout the day.</p>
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
                      <FormItem className="space-y-3">
                        <FormLabel className="text-base">{q.label}</FormLabel>
                        <FormControl>
                          {q.type === "boolean" ? (
                            <RadioGroup
                              onValueChange={(val) => field.onChange(val === "true")}
                              className="flex gap-4"
                            >
                              <FormItem className="flex items-center space-x-2 space-y-0">
                                <FormControl><RadioGroupItem value="true" /></FormControl>
                                <FormLabel className="font-normal">Yes</FormLabel>
                              </FormItem>
                              <FormItem className="flex items-center space-x-2 space-y-0">
                                <FormControl><RadioGroupItem value="false" /></FormControl>
                                <FormLabel className="font-normal">No</FormLabel>
                              </FormItem>
                            </RadioGroup>
                          ) : q.type === "number" ? (
                            <Input 
                              type="number" 
                              {...field} 
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            />
                          ) : (
                            <Textarea {...field} className="min-h-[100px]" />
                          )}
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}

                <Button type="submit" className="w-full" disabled={mutation.isPending}>
                  {mutation.isPending ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                  ) : (
                    "Save Spot Check-in"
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