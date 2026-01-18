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
import { StreakDisplay } from "@/components/streak-display";
import { Skeleton } from "@/components/ui/skeleton";
import { UserHeader } from "@/components/user-header";

export default function GratitudePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  const form = useForm({
    resolver: zodResolver(insertGratitudeEntrySchema),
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
      toast({ title: "Gratitude Saved", description: "Your gratitude list has been recorded." });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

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
            <CardTitle className="text-2xl font-bold">Gratitude List</CardTitle>
            <p className="text-muted-foreground italic">List 5 things you are grateful for today.</p>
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
                        <FormLabel>Gratitude #{i}</FormLabel>
                        <FormControl>
                          <Textarea {...field} className="min-h-[80px]" placeholder={`I am grateful for...`} />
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