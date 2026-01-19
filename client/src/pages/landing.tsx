import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Heart, Calendar, TrendingUp, Shield, Leaf, Users, BookOpen, Sparkles, ArrowRight } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      <nav className="fixed top-0 left-0 right-0 z-50 glass-subtle border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/20">
                <Leaf className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-semibold text-lg tracking-tight">Tenth Step</span>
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
                <Button data-testid="button-login-nav" className="btn-glow">Sign In</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-16">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[calc(100vh-12rem)]">
            <div className="space-y-8 animate-slide-up">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium">
                <Leaf className="w-4 h-4" />
                <span>Recovery Made Simple</span>
              </div>
              
              <div className="space-y-5">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.1]">
                  Your Daily Journey
                  <span className="block gradient-text">in Recovery</span>
                </h1>
                <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
                  Track your tenth step inventory each day. Reflect on your actions, 
                  build healthy habits, and celebrate your progress in recovery.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/register">
                  <Button size="lg" className="btn-glow gap-2" data-testid="button-get-started">
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Button size="lg" variant="outline" asChild data-testid="button-learn-more">
                  <a href="#features">Learn More</a>
                </Button>
              </div>
              
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Shield className="w-4 h-4 text-primary" />
                  </div>
                  <span>Private & Secure</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                    <Heart className="w-4 h-4 text-accent" />
                  </div>
                  <span>Free Forever</span>
                </div>
              </div>
            </div>

            <div className="relative animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/10 to-transparent rounded-3xl blur-3xl" />
              <div className="absolute -top-8 -right-8 w-48 h-48 bg-accent/10 rounded-full blur-3xl" />
              <Card className="relative glass-card border-0 shadow-xl">
                <CardContent className="p-8 space-y-6">
                  <div className="text-center space-y-3">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 mb-4">
                      <Leaf className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-2xl font-semibold">Today's Reflection</h3>
                    <p className="text-muted-foreground">Take a moment to reflect on your day</p>
                  </div>
                  <div className="space-y-3">
                    {[
                      "Was I resentful?",
                      "Was I dishonest?",
                      "Did I think of what I could do for others?",
                    ].map((question, i) => (
                      <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
                        <div className="w-5 h-5 rounded-full border-2 border-primary/30" />
                        <span className="text-sm font-medium">{question}</span>
                      </div>
                    ))}
                    <div className="text-center text-sm text-muted-foreground pt-2">
                      + many more reflection questions
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl font-semibold">Support Your Recovery Journey</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Simple tools designed to help you stay accountable and track your progress
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="glass-card hover-elevate border-0 shadow-sm" data-testid="card-feature-checkin">
              <CardContent className="p-6 space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                  <Calendar className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">Daily Check-In</h3>
                <p className="text-muted-foreground">
                  Answer reflection questions each day based on the NA tenth step. 
                  Build a habit of self-reflection.
                </p>
              </CardContent>
            </Card>

            <Card className="glass-card hover-elevate border-0 shadow-sm" data-testid="card-feature-streak">
              <CardContent className="p-6 space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center">
                  <TrendingUp className="w-7 h-7 text-accent" />
                </div>
                <h3 className="font-semibold text-lg">Track Your Streak</h3>
                <p className="text-muted-foreground">
                  See how many consecutive days you've completed your tenth step. 
                  Celebrate your consistency.
                </p>
              </CardContent>
            </Card>

            <Card className="glass-card hover-elevate border-0 shadow-sm" data-testid="card-feature-cleantime">
              <CardContent className="p-6 space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-chart-3/20 to-chart-3/10 flex items-center justify-center">
                  <Users className="w-7 h-7 text-chart-3" />
                </div>
                <h3 className="font-semibold text-lg">Clean Time Counter</h3>
                <p className="text-muted-foreground">
                  Set your sobriety date and see your clean time displayed 
                  prominently each day you log in.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>One day at a time. Your journey matters.</p>
        </div>
      </footer>
    </div>
  );
}
