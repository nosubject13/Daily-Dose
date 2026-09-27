import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Sparkles } from "lucide-react";
import jftIcon from "@/assets/icons/jft-icon.png";
import { isEarlierLocalDay } from "@/lib/reading-date";

interface JFTContent {
  date: string;
  title: string;
  page: string;
  quote: string;
  source: string;
  reading: string;
  justForToday: string;
}

export function JustForToday() {
  const { data: jft, isLoading, isError } = useQuery<JFTContent>({
    queryKey: ["/api/jft"],
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    retry: 2,
  });

  if (isLoading) {
    return (
      <Card className="glass-card border-0 shadow-lg">
        <CardHeader>
          <Skeleton className="h-6 w-48 rounded-lg" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-4 w-3/4 rounded-lg" />
        </CardContent>
      </Card>
    );
  }

  if (isError || !jft) {
    return (
      <Card className="glass-card border-0 shadow-lg">
        <CardContent className="p-8 text-center text-muted-foreground">
          <div className="w-12 h-12 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-6 h-6 opacity-50" />
          </div>
          <p>Unable to load today's meditation. Please try again later.</p>
          <a href="https://jft.na.org/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            Read it on the NA website
          </a>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-0 shadow-xl overflow-hidden" data-testid="card-jft">
      <CardHeader className="bg-gradient-to-br from-primary/10 to-transparent pb-6 border-b border-border/50">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-primary uppercase tracking-wider" data-testid="text-jft-date">
              {jft.date}
            </p>
            <CardTitle className="text-2xl font-semibold" data-testid="text-jft-title">
              {jft.title}
            </CardTitle>
            {jft.page && (
              <p className="text-sm text-muted-foreground">Page {jft.page}</p>
            )}
          </div>
          <div className="w-14 h-14 rounded-2xl overflow-hidden flex-shrink-0">
            <img src={jftIcon} alt="Just For Today" className="w-full h-full object-cover" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-8 p-6 md:p-8">
        {isEarlierLocalDay(jft.date) && (
          <p role="status" className="text-sm text-muted-foreground">
            NA has not posted the reading for your local date yet. Showing the latest available reading from {jft.date}.
            This page checks again automatically.
          </p>
        )}
        {jft.quote && (
          <div className="relative rounded-2xl bg-muted/30 p-6">
            <div className="absolute -left-2 top-2 text-5xl text-primary/20 font-serif leading-none">"</div>
            <blockquote className="text-base md:text-lg italic text-foreground/90 leading-relaxed pl-4" data-testid="text-jft-quote">
              {jft.quote}
            </blockquote>
            {jft.source && (
              <cite className="text-sm text-muted-foreground mt-3 block text-right italic">
                {jft.source}
              </cite>
            )}
          </div>
        )}

        {jft.reading && (
          <div className="prose prose-sm dark:prose-invert max-w-none space-y-4" data-testid="text-jft-reading">
            {jft.reading.split('\n\n').map((paragraph, i) => (
              <p key={i} className="text-base leading-relaxed text-foreground/80">
                {paragraph}
              </p>
            ))}
          </div>
        )}

        {jft.justForToday && (
          <div className="bg-gradient-to-br from-accent/15 to-transparent rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-sm font-bold text-accent uppercase tracking-wider mb-2">Just for Today</p>
                <p className="text-base text-foreground/90 leading-relaxed" data-testid="text-jft-affirmation">
                  {jft.justForToday}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-border/30 text-center">
          <p className="text-xs text-muted-foreground">
            Content sourced from{" "}
            <a
              href="https://jft.na.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-foreground transition-colors"
            >
              jft.na.org
            </a>
            . All rights reserved by NA World Services.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
