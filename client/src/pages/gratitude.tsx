import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertGratitudeEntrySchema, type UserProfile } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import gratitudeHeartIcon from "@/assets/icons/gratitude-heart-3d.png";
import { StreakDisplay } from "@/components/streak-display";
import { Skeleton } from "@/components/ui/skeleton";
import { UserHeader } from "@/components/user-header";

const clientGratitudeSchema = insertGratitudeEntrySchema.omit({ userId: true });

export default function GratitudePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  const form = useForm({
    resolver: zodResolver(clientGratitudeSchema),
    defaultValues: {
      entryDate: new Date().toISOString().split('T')[0],
      item1: "",
      item2: "",
      item3: "",
      item4: "",
      item5: "",
    }
  });

  const mutation = useMutation({
    mutationFn: async (values: any) => {
      return apiRequest("POST", "/api/gratitude", values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/history/gratitude"] });
      toast({ title: "Gratitude Saved", description: "Your gratitude list has been recorded." });
      setLocation("/history/gratitude");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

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
                <img src={gratitudeHeartIcon} alt="Gratitude List" className="w-full h-full object-cover" />
              </div>
              <CardTitle className="text-2xl font-semibold">Gratitude List</CardTitle>
            </div>
            <p className="text-muted-foreground leading-relaxed">List 5 things you are grateful for today.</p>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-6">
                {[1, 2, 3, 4, 5].map((i) => (
                  <FormField
                    key={i}
                    control={form.control}
                    name={`item${i}` as any}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-muted-foreground">Gratitude #{i}</FormLabel>
                        <FormControl>
                          <Textarea 
                            {...field} 
                            className="min-h-[80px] bg-muted/30 border-border/50 focus:bg-background transition-colors" 
                            placeholder="I am grateful for..."
                            data-testid={`input-gratitude-${i}`}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}

                <Button type="submit" className="w-full btn-glow" disabled={mutation.isPending} data-testid="button-submit-gratitude">
                  {mutation.isPending ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                  ) : (
                    "Save Gratitude List"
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