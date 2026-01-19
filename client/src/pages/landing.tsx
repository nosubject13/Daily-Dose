import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Heart, Calendar, TrendingUp, Shield, Sparkles, Users, BookOpen } from "lucide-react";

export default function Landing() {
  const { user } = useAuth();
  const { data: meetingsData } = useQuery<{ count: number }>({
    queryKey: ["/api/spot/meetings-count"],
    enabled: !!user,
  });

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/80 border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-semibold text-lg">Tenth Step</span>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link href="/jft">
                <Button variant="ghost" className="hidden sm:flex gap-2" data-testid="button-jft-nav">
                  <BookOpen className="w-4 h-4" />
                  JFT
                </Button>
              </Link>
              <Link href="/spad">
                <Button variant="ghost" className="hidden sm:flex gap-2" data-testid="button-spad-nav">
                  <Sparkles className="w-4 h-4" />
                  SPAD
                </Button>
              </Link>
              <Link href="/login">
                <Button data-testid="button-login-nav">Sign In</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-16">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[calc(100vh-12rem)]">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight">
                  Your Daily Journey in Recovery
                </h1>
                <p className="text-lg text-muted-foreground max-w-lg">
                  Track your tenth step inventory each day. Reflect on your actions, 
                  build healthy habits, and celebrate your progress in recovery.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/register">
                  <Button size="lg" data-testid="button-get-started">Get Started</Button>
                </Link>
                <Button size="lg" variant="outline" asChild data-testid="button-learn-more">
                  <a href="#features">Learn More</a>
                </Button>
              </div>
              
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-accent" />
                  <span>Private & Secure</span>
                </div>
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-accent" />
                  <span>Free Forever</span>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/10 to-transparent rounded-3xl blur-3xl" />
              <div className="flex flex-col gap-4 relative">
                {user && (
                  <Card className="bg-primary/5 border-primary/20 backdrop-blur">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Users className="w-5 h-5 text-primary" />
                          <span className="font-medium">Meetings (30 Days)</span>
                        </div>
                        <span className="text-3xl font-bold text-primary">{meetingsData?.count || 0}</span>
                      </div>
                    </CardContent>
                  </Card>
                )}
                <Card className="bg-card/80 backdrop-blur">
                <CardContent className="p-8 space-y-6">
                  <div className="text-center space-y-2">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                      <Sparkles className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="font-serif text-2xl">Today's Reflection</h3>
                    <p className="text-muted-foreground">Take a moment to reflect on your day</p>
                  </div>
                  <div className="space-y-4">
                    {[
                      "Was I resentful?",
                      "Was I dishonest?",
                      "Did I think of what I could do for others?",
                    ].map((question, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                        <div className="w-5 h-5 rounded-full border-2 border-muted-foreground/30" />
                        <span className="text-sm">{question}</span>
                      </div>
                    ))}
                    <div className="text-center text-sm text-muted-foreground">
                      + 7 more questions
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center space-y-4 mb-16">
            <h2 className="font-serif text-3xl sm:text-4xl">Support Your Recovery Journey</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Simple tools designed to help you stay accountable and track your progress
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="hover-elevate">
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">Daily Check-In</h3>
                <p className="text-muted-foreground text-sm">
                  Answer 10 simple questions each day based on the NA tenth step. 
                  Build a habit of self-reflection.
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-semibold text-lg">Track Your Streak</h3>
                <p className="text-muted-foreground text-sm">
                  See how many consecutive days you've completed your tenth step. 
                  Celebrate your consistency.
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 rounded-lg bg-chart-3/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-chart-3" />
                </div>
                <h3 className="font-semibold text-lg">Clean Time Counter</h3>
                <p className="text-muted-foreground text-sm">
                  Set your sobriety date and see your clean time displayed 
                  prominently each day you log in.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>One day at a time. Your journey matters.</p>
        </div>
      </footer>
    </div>
  );
}
