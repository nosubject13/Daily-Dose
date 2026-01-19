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
import { StreakDisplay } from "@/components/streak-display";
import { Skeleton } from "@/components/ui/skeleton";
import { UserHeader } from "@/components/user-header";

export default function MorningCheckinPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  const form = useForm({
    resolver: zodResolver(insertMorningCheckinSchema),
    defaultValues: {
      entryDate: new Date().toISOString().split('T')[0],
      rememberWorstDay: null as any,
      recoveryPlan: "",
      focusedOnClean: null as any,
      askForGuidance: null as any,
      willingStayClean: null as any,
      actSelfless: null as any,
    }
  });

  const mutation = useMutation({
    mutationFn: async (values: any) => {
      return apiRequest("POST", "/api/morning", values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      toast({ title: "Check-in Saved", description: "Your morning check-in has been recorded." });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const questions = [
    { id: "rememberWorstDay", label: "Do I remember my worst day using?", type: "boolean" },
    { id: "recoveryPlan", label: "What will I do for my recovery today?", type: "text" },
    { id: "focusedOnClean", label: "Am I focused on staying clean just for today?", type: "boolean" },
    { id: "askForGuidance", label: "Did I ask for guidance from a Higher Power?", type: "boolean" },
    { id: "willingStayClean", label: "Am I willing to do whatever it takes to stay clean?", type: "boolean" },
    { id: "actSelfless", label: "Will I act selfless today and make the world a better place?", type: "boolean" },
  ];

  return (
    <div className="min-h-screen bg-background pb-8">
      <UserHeader />
      <main className="max-w-2xl mx-auto px-4 pt-8 space-y-6">
        <Button variant="ghost" onClick={() => setLocation("/")} className="gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Button>

        {profileLoading ? (
          <Skeleton className="h-20 w-full" />
        ) : (
          <StreakDisplay
            currentStreak={profile?.currentStreak || 0}
            longestStreak={profile?.longestStreak || 0}
          />
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Morning Check-in</CardTitle>
            <p className="text-muted-foreground italic">Narcotics Anonymous morning reflections to focus on the day ahead.</p>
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