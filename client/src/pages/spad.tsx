import { useQuery } from "@tanstack/react-query";
import { UserHeader } from "@/components/user-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import spadIcon from "@/assets/icons/spad-icon.png";
import { isEarlierLocalDay } from "@/lib/reading-date";

interface SPADContent {
  date: string;
  title: string;
  quote: string;
  source: string;
  reading: string;
  reflection: string;
}

export default function SPADPage() {
  const [, setLocation] = useLocation();

  const { data: spad, isLoading, error } = useQuery<SPADContent>({
    queryKey: ["/api/spad"],
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30 pb-8">
      <UserHeader />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        <div className="space-y-6">
          <Button variant="ghost" onClick={() => setLocation("/")} className="gap-2" data-testid="button-back">
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>

          {isLoading ? (
            <Card className="glass-card border-0 shadow-lg overflow-hidden">
              <CardHeader className="space-y-4">
                <Skeleton className="h-4 w-32 rounded-lg" />
                <Skeleton className="h-8 w-64 rounded-lg" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-24 w-full rounded-xl" />
                <Skeleton className="h-48 w-full rounded-xl" />
                <Skeleton className="h-16 w-full rounded-xl" />
              </CardContent>
            </Card>
          ) : error ? (
            <div className="text-center p-8 bg-destructive/10 rounded-2xl text-destructive">
              Failed to load daily meditation. Please try again later.
            </div>
          ) : spad ? (
            <Card className="glass-card border-0 shadow-xl overflow-hidden">
              <CardHeader className="text-center space-y-3 pb-8 border-b border-border/50 bg-gradient-to-br from-accent/10 to-transparent">
                <div className="w-16 h-16 rounded-2xl overflow-hidden mx-auto mb-2">
                  <img src={spadIcon} alt="SPAD" className="w-full h-full object-cover" />
                </div>
                {spad.date && (
                  <p className="text-sm font-medium text-primary uppercase tracking-wider">
                    {spad.date}
                  </p>
                )}
                {spad.title && (
                  <CardTitle className="text-3xl md:text-4xl font-semibold text-foreground">
                    {spad.title}
                  </CardTitle>
                )}
              </CardHeader>

              <CardContent className="p-6 md:p-10 space-y-10">
                {isEarlierLocalDay(spad.date) && (
                  <p role="status" className="text-sm text-muted-foreground">
                    NA has not posted the reading for your local date yet. Showing the latest available reading from {spad.date}.
                    This page checks again automatically.
                  </p>
                )}
                {spad.quote && (
                  <div className="relative rounded-2xl bg-muted/30 p-6">
                    <div className="absolute -left-2 top-2 text-6xl text-primary/20 font-serif leading-none">"</div>
                    <blockquote className="text-lg md:text-xl text-foreground/90 font-medium italic leading-relaxed pl-6">
                      {spad.quote}
                    </blockquote>
                    {spad.source && (
                      <p className="mt-4 text-sm text-muted-foreground font-medium text-right italic">
                        {spad.source}
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-6">
                  {spad.reading.split('\n\n').map((paragraph, i) => (
                    <p key={i} className="text-base md:text-lg text-foreground/80 leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="pt-8 border-t border-border/50">
                  <div className="bg-gradient-to-br from-primary/10 to-transparent p-6 rounded-2xl space-y-3">
                    <p className="text-sm font-bold text-primary uppercase tracking-widest">
                      Today's Reflection
                    </p>
                    <p className="text-lg text-foreground leading-relaxed font-medium italic">
                      {spad.reflection}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-border/30 text-center">
                  <p className="text-xs text-muted-foreground">
                    Content sourced from{" "}
                    <a
                      href="https://www.spadna.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2 hover:text-foreground transition-colors"
                    >
                      spadna.org
                    </a>
                    . All rights reserved by NA World Services.
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </main>
    </div>
  );
}
