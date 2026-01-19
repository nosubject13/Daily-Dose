import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { UserHeader } from "@/components/user-header";
import { CleanTimeDisplay } from "@/components/clean-time-display";
import { StreakDisplay } from "@/components/streak-display";
import { DailyCheckinForm } from "@/components/daily-checkin-form";
import { SobrietyDateSetup } from "@/components/sobriety-date-setup";
import { EntryHistory } from "@/components/entry-history";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ClipboardCheck, History, ListTodo, BookOpen, Sparkles } from "lucide-react";
import { Link } from "wouter";
import type { UserProfile, DailyEntry } from "@shared/schema";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    enabled: !!user,
  });

  const { data: meetingsData, isLoading: meetingsLoading } = useQuery<{ count: number }>({
    queryKey: ["/api/spot/meetings-count"],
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
            <div className="space-y-4">
              <CleanTimeDisplay sobrietyDate={profile.sobrietyDate} />
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <ListTodo className="w-4 h-4" />
                  <span className="text-sm font-medium">Meetings (Last 30 Days)</span>
                </div>
                <span className="text-2xl font-bold text-primary">{meetingsData?.count || 0}</span>
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link href="/jft">
              <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                <BookOpen className="w-6 h-6" />
                <div className="flex flex-col text-left">
                  <span className="font-bold">Just For Today</span>
                  <span className="text-xs text-muted-foreground font-normal">Daily Meditation</span>
                </div>
              </Button>
            </Link>
            <Link href="/spad">
              <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                <Sparkles className="w-6 h-6" />
                <div className="flex flex-col text-left">
                  <span className="font-bold">SPAD</span>
                  <span className="text-xs text-muted-foreground font-normal">Spiritual Principle a Day</span>
                </div>
              </Button>
            </Link>
          </div>

          {profileLoading ? (
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
            </div>
          ) : null}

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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="text-center p-8 bg-card rounded-lg border border-dashed space-y-4">
                    {!profileLoading && profile && (
                      <div className="flex justify-center gap-4 mb-2">
                        <div className="flex flex-col items-center">
                          <span className="text-2xl font-bold text-primary">{profile.currentStreak}</span>
                          <span className="text-xs text-muted-foreground uppercase tracking-wider">Current Streak</span>
                        </div>
                        <div className="border-r border-primary/10" />
                        <div className="flex flex-col items-center">
                          <span className="text-2xl font-bold text-primary">{profile.longestStreak}</span>
                          <span className="text-xs text-muted-foreground uppercase tracking-wider">Best Streak</span>
                        </div>
                      </div>
                    )}
                    <Link href="/inventory">
                      <Button className="w-full">10th Step Inventory</Button>
                    </Link>
                  </div>

                  <div className="text-center p-8 bg-card rounded-lg border border-dashed space-y-4">
                    <div className="flex justify-center gap-4 mb-2">
                      <div className="flex flex-col items-center">
                        <span className="text-2xl font-bold text-primary">{profile?.currentStreak || 0}</span>
                        <span className="text-xs text-muted-foreground uppercase tracking-wider">Current Streak</span>
                      </div>
                    </div>
                    <Link href="/gratitude">
                      <Button variant="outline" className="w-full">Gratitude List</Button>
                    </Link>
                  </div>

                  <div className="text-center p-8 bg-card rounded-lg border border-dashed space-y-4">
                    <div className="flex justify-center gap-4 mb-2">
                      <div className="flex flex-col items-center">
                        <span className="text-2xl font-bold text-primary">{profile?.currentStreak || 0}</span>
                        <span className="text-xs text-muted-foreground uppercase tracking-wider">Current Streak</span>
                      </div>
                    </div>
                    <Link href="/morning">
                      <Button variant="outline" className="w-full">Morning Check-in</Button>
                    </Link>
                  </div>

                  <div className="text-center p-8 bg-card rounded-lg border border-dashed space-y-4">
                    <div className="flex justify-center gap-4 mb-2">
                      <div className="flex flex-col items-center">
                        <span className="text-2xl font-bold text-primary">{profile?.currentStreak || 0}</span>
                        <span className="text-xs text-muted-foreground uppercase tracking-wider">Current Streak</span>
                      </div>
                    </div>
                    <Link href="/spot">
                      <Button variant="outline" className="w-full">Spot Check-in</Button>
                    </Link>
                  </div>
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
