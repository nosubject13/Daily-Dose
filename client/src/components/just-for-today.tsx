import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Quote, Sparkles } from "lucide-react";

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
    staleTime: 1000 * 60 * 60,
    retry: 2,
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </CardContent>
      </Card>
    );
  }

  if (isError || !jft) {
    return (
      <Card className="bg-muted/30">
        <CardContent className="p-6 text-center text-muted-foreground">
          <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p>Unable to load today's meditation. Please try again later.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden" data-testid="card-jft">
      <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10 pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground" data-testid="text-jft-date">
              {jft.date}
            </p>
            <CardTitle className="text-xl" data-testid="text-jft-title">
              {jft.title}
            </CardTitle>
            {jft.page && (
              <p className="text-sm text-muted-foreground">Page {jft.page}</p>
            )}
          </div>
          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-5 h-5 text-primary" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        {jft.quote && (
          <div className="relative pl-4 border-l-2 border-primary/30">
            <Quote className="absolute -left-3 -top-1 w-5 h-5 text-primary/40 bg-card" />
            <blockquote className="text-sm italic text-muted-foreground" data-testid="text-jft-quote">
              "{jft.quote}"
            </blockquote>
            {jft.source && (
              <cite className="text-xs text-muted-foreground/70 mt-1 block not-italic">
                {jft.source}
              </cite>
            )}
          </div>
        )}

        {jft.reading && (
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <p className="text-sm leading-relaxed text-foreground/90" data-testid="text-jft-reading">
              {jft.reading}
            </p>
          </div>
        )}

        {jft.justForToday && (
          <div className="bg-accent/10 rounded-lg p-4 border border-accent/20">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-accent mb-1">Just for Today</p>
                <p className="text-sm text-foreground/90" data-testid="text-jft-affirmation">
                  {jft.justForToday}
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
