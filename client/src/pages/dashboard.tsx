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
import { Card, CardContent } from "@/components/ui/card";
import { ClipboardCheck, History, BookOpen, Sparkles, Heart, Sun, Target, Calendar } from "lucide-react";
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

  const tools = [
    { 
      href: "/morning", 
      icon: Sun, 
      title: "Morning Check-in", 
      description: "Start your day right",
      streak: profile?.currentStreak || 0
    },
    { 
      href: "/gratitude", 
      icon: Heart, 
      title: "Gratitude List", 
      description: "Count your blessings",
      streak: profile?.currentStreak || 0
    },
    { 
      href: "/inventory", 
      icon: ClipboardCheck, 
      title: "10th Step Inventory", 
      description: "Daily reflection",
      streak: profile?.currentStreak || 0
    },
    { 
      href: "/spot", 
      icon: Target, 
      title: "Spot Check-in", 
      description: "Quick reflection",
      streak: profile?.currentStreak || 0
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      <UserHeader />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8 animate-fade-in">
          {profileLoading ? (
            <Skeleton className="h-32 w-full rounded-2xl" />
          ) : profile?.sobrietyDate ? (
            <div className="space-y-6 animate-slide-up">
              <CleanTimeDisplay sobrietyDate={profile.sobrietyDate} />
              
              <div className="grid grid-cols-2 gap-4">
                <Card className="glass-card hover-elevate border-0 shadow-sm" data-testid="card-meetings-30">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="p-2.5 rounded-xl bg-primary/10">
                        <Calendar className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Meetings (30 days)</p>
                        <p className="text-2xl font-semibold text-foreground" data-testid="text-meetings-count">{meetingsData?.count || 0}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="glass-card hover-elevate border-0 shadow-sm" data-testid="card-current-streak">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="p-2.5 rounded-xl bg-accent/10">
                        <Sparkles className="w-5 h-5 text-accent" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Current Streak</p>
                        <p className="text-2xl font-semibold text-foreground" data-testid="text-dashboard-streak">{profile?.currentStreak || 0} days</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <Link href="/jft" data-testid="link-jft">
              <Card className="glass-card hover-elevate cursor-pointer border-0 shadow-sm" data-testid="card-jft-nav">
                <CardContent className="p-5 flex items-center gap-4 flex-wrap">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <BookOpen className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">Just For Today</p>
                    <p className="text-sm text-muted-foreground">Daily Meditation</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link href="/spad" data-testid="link-spad">
              <Card className="glass-card hover-elevate cursor-pointer border-0 shadow-sm" data-testid="card-spad-nav">
                <CardContent className="p-5 flex items-center gap-4 flex-wrap">
                  <div className="p-3 rounded-xl bg-accent/10">
                    <Sparkles className="w-6 h-6 text-accent" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">SPAD</p>
                    <p className="text-sm text-muted-foreground">Spiritual Principle a Day</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>

          {showSobrietySetup && <SobrietyDateSetup />}

          <Tabs defaultValue="today" className="w-full animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <TabsList className="grid w-full grid-cols-2 bg-muted/50 backdrop-blur-sm p-1 rounded-xl">
              <TabsTrigger 
                value="today" 
                className="gap-2 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all" 
                data-testid="tab-today"
              >
                <ClipboardCheck className="w-4 h-4" />
                Today
              </TabsTrigger>
              <TabsTrigger 
                value="history" 
                className="gap-2 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all" 
                data-testid="tab-history"
              >
                <History className="w-4 h-4" />
                History
              </TabsTrigger>
            </TabsList>

            <TabsContent value="today" className="mt-6">
              {todayLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Skeleton className="h-40 rounded-2xl" />
                  <Skeleton className="h-40 rounded-2xl" />
                  <Skeleton className="h-40 rounded-2xl" />
                  <Skeleton className="h-40 rounded-2xl" />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {tools.map((tool, index) => (
                    <Link key={tool.href} href={tool.href} data-testid={`link-tool-${tool.href.replace('/', '')}`}>
                      <Card 
                        className="glass-card hover-elevate cursor-pointer border-0 shadow-sm h-full"
                        style={{ animationDelay: `${0.1 * index}s` }}
                        data-testid={`card-tool-${tool.href.replace('/', '')}`}
                      >
                        <CardContent className="p-6 flex flex-col h-full">
                          <div className="flex items-start justify-between gap-2 flex-wrap mb-4">
                            <div className="p-3 rounded-xl bg-primary/10">
                              <tool.icon className="w-6 h-6 text-primary" />
                            </div>
                            {tool.streak > 0 && (
                              <div className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                                {tool.streak} day streak
                              </div>
                            )}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg text-foreground mb-1">{tool.title}</h3>
                            <p className="text-sm text-muted-foreground">{tool.description}</p>
                          </div>
                          <Button className="w-full mt-4 btn-glow" data-testid={`button-start-${tool.href.replace('/', '')}`}>
                            Start
                          </Button>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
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
