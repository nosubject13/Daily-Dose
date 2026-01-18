import { useQuery } from "@tanstack/react-query";
import { UserHeader } from "@/components/user-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useLocation } from "wouter";

interface SPADContent {
  date: string;
  title: string;
  quote: string;
  source: string;
  reading: string;
  justForToday: string;
}

export default function SPADPage() {
  const [, setLocation] = useLocation();

  const { data: spad, isLoading, error } = useQuery<SPADContent>({
    queryKey: ["/api/spad"],
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
  });

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          <Button variant="ghost" onClick={() => setLocation("/")} className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>

          {isLoading ? (
            <Card className="overflow-hidden border-none shadow-none bg-accent/5">
              <CardHeader className="space-y-4">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-12 w-full" />
              </CardContent>
            </Card>
          ) : error ? (
            <div className="text-center p-8 bg-destructive/10 rounded-lg text-destructive">
              Failed to load daily meditation. Please try again later.
            </div>
          ) : spad ? (
            <Card className="overflow-hidden border-none shadow-lg bg-card">
              <CardHeader className="text-center space-y-2 pb-8 border-b bg-accent/5">
                <p className="text-sm font-medium text-primary uppercase tracking-wider">
                  {spad.date}
                </p>
                <CardTitle className="text-3xl font-serif md:text-4xl text-foreground">
                  {spad.title}
                </CardTitle>
              </CardHeader>

              <CardContent className="p-6 md:p-10 space-y-10">
                <div className="relative">
                  <div className="absolute -left-4 top-0 text-6xl text-primary/20 font-serif leading-none">"</div>
                  <blockquote className="text-lg md:text-xl text-foreground/90 font-medium italic leading-relaxed pl-4">
                    {spad.quote}
                  </blockquote>
                  <p className="mt-4 text-sm text-muted-foreground font-medium text-right italic">
                    {spad.source}
                  </p>
                </div>

                <div className="space-y-6">
                  {spad.reading.split('\n\n').map((paragraph, i) => (
                    <p key={i} className="text-base md:text-lg text-foreground/80 leading-relaxed indent-4">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="pt-8 border-t border-primary/10">
                  <div className="bg-primary/5 p-6 rounded-2xl space-y-3 border border-primary/10">
                    <p className="text-sm font-bold text-primary uppercase tracking-widest">
                      Just for Today:
                    </p>
                    <p className="text-lg text-foreground leading-relaxed font-medium italic">
                      {spad.justForToday}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </main>
    </div>
  );
}
