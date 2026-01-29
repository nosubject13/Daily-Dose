import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { UserHeader } from "@/components/user-header";
import { CleanTimeDisplay } from "@/components/clean-time-display";
import { StreakDisplay } from "@/components/streak-display";
import { DailyCheckinForm } from "@/components/daily-checkin-form";
import { SobrietyDateSetup } from "@/components/sobriety-date-setup";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ClipboardCheck, History } from "lucide-react";
import { Link } from "wouter";
import morningSunriseIcon from "@/assets/icons/morning-sunrise-3d.png";
import jftIcon from "@/assets/icons/jft-icon.png";
import spadIcon from "@/assets/icons/spad-icon.png";
import gratitudeHeartIcon from "@/assets/icons/gratitude-heart-3d.png";
import nightlyMoonIcon from "@/assets/icons/nightly-moon-3d.png";
import inventoryChecklistIcon from "@/assets/icons/inventory-checklist-3d.png";
import emergencyIcon from "@/assets/icons/emergency-response-3d.png";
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

  const tools = [
    { 
      href: "/morning", 
      iconSrc: morningSunriseIcon, 
      title: "Morning Check-in", 
      description: "Start your day right",
      streak: profile?.currentStreak || 0
    },
    { 
      href: "/gratitude", 
      iconSrc: gratitudeHeartIcon, 
      title: "Gratitude List", 
      description: "Count your blessings",
      streak: profile?.currentStreak || 0
    },
    { 
      href: "/spot", 
      iconSrc: nightlyMoonIcon, 
      title: "Nightly Check-in", 
      description: "End your day right",
      streak: profile?.currentStreak || 0
    },
    { 
      href: "/inventory", 
      iconSrc: inventoryChecklistIcon, 
      title: "10th Step Inventory", 
      description: "Daily reflection",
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
            <div className="animate-slide-up">
              <CleanTimeDisplay sobrietyDate={profile.sobrietyDate} />
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <Link href="/jft" data-testid="link-jft">
              <Card className="glass-card hover-elevate cursor-pointer border-0 shadow-sm" data-testid="card-jft-nav">
                <CardContent className="p-5 flex items-center gap-4 flex-wrap">
                  <div className="w-12 h-12 rounded-xl overflow-hidden shadow-lg" style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}>
                    <img src={jftIcon} alt="Just For Today" className="w-full h-full object-cover" />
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
                  <div className="w-12 h-12 rounded-xl overflow-hidden shadow-lg" style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}>
                    <img src={spadIcon} alt="SPAD" className="w-full h-full object-cover" />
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

          <div className="flex items-center justify-between mb-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5" />
              Today's Tools
            </h2>
          </div>

          <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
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
                          <div className="w-14 h-14 rounded-xl overflow-hidden shadow-lg" style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}>
                            <img src={tool.iconSrc} alt={tool.title} className="w-full h-full object-cover" />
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
          </div>

          <div className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <Link href="/emergency" data-testid="link-emergency">
              <Card className="glass-card hover-elevate cursor-pointer border-0 shadow-sm border-l-4 border-l-destructive/50" data-testid="card-emergency">
                <CardContent className="p-6 flex items-center gap-4 flex-wrap">
                  <div className="w-14 h-14 rounded-xl overflow-hidden shadow-lg" style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}>
                    <img src={emergencyIcon} alt="4th Step Emergency Response" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-foreground">4th Step Emergency Response</h3>
                    <p className="text-sm text-muted-foreground">When you're activated, work through 7 grounding questions</p>
                  </div>
                  <Button className="btn-glow" data-testid="button-start-emergency">
                    Start
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </div>

          <div className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <Link href="/history" data-testid="link-history">
              <Card className="glass-card hover-elevate cursor-pointer border-0 shadow-sm bg-gradient-to-r from-primary/5 to-accent/5" data-testid="card-history">
                <CardContent className="p-6 flex items-center gap-4 flex-wrap">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center shadow-lg">
                    <History className="w-7 h-7 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-foreground">Your Recovery Journey</h3>
                    <p className="text-sm text-muted-foreground">Review your past 30 days of check-ins, gratitude lists, inventories, and reflections</p>
                  </div>
                  <Button variant="outline" className="gap-2" data-testid="button-view-history">
                    View History
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
