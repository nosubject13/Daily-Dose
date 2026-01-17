import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { UserHeader } from "@/components/user-header";
import { CleanTimeDisplay } from "@/components/clean-time-display";
import { JustForToday } from "@/components/just-for-today";
import { StreakDisplay } from "@/components/streak-display";
import { DailyCheckinForm } from "@/components/daily-checkin-form";
import { SobrietyDateSetup } from "@/components/sobriety-date-setup";
import { EntryHistory } from "@/components/entry-history";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ClipboardCheck, History, ListTodo } from "lucide-react";
import { Link } from "wouter";
import type { UserProfile, DailyEntry } from "@shared/schema";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    enabled: !!user,
  });

  const { data: todayEntry, isLoading: todayLoading } = useQuery<DailyEntry | null>({
    queryKey: ["/api/entries/today"],
    enabled: !!user,
  });

  const showSobrietySetup = !profileLoading && !profile?.sobrietyDate;

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {profileLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : profile?.sobrietyDate ? (
            <CleanTimeDisplay sobrietyDate={profile.sobrietyDate} />
          ) : null}

          <JustForToday />

          {profileLoading ? (
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
            </div>
          ) : (
            <StreakDisplay
              currentStreak={profile?.currentStreak || 0}
              longestStreak={profile?.longestStreak || 0}
            />
          )}

          <div className="flex justify-center">
            <Link href="/inventory">
              <Button size="lg" className="w-full sm:w-auto gap-2" data-testid="button-daily-inventory">
                <ListTodo className="w-5 h-5" />
                Daily Inventory
              </Button>
            </Link>
          </div>

          {showSobrietySetup && <SobrietyDateSetup />}

          <Tabs defaultValue="today" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="today" className="gap-2" data-testid="tab-today">
                <ClipboardCheck className="w-4 h-4" />
                Today
              </TabsTrigger>
              <TabsTrigger value="history" className="gap-2" data-testid="tab-history">
                <History className="w-4 h-4" />
                History
              </TabsTrigger>
            </TabsList>

            <TabsContent value="today" className="mt-6">
              {todayLoading ? (
                <Skeleton className="h-96 w-full" />
              ) : (
                <div className="text-center p-8 bg-card rounded-lg border border-dashed">
                  <p className="text-muted-foreground mb-4">Ready for your daily inventory?</p>
                  <Link href="/inventory">
                    <Button>Start Daily Inventory</Button>
                  </Link>
                </div>
              )}
            </TabsContent>

            <TabsContent value="history" className="mt-6">
              <EntryHistory />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
