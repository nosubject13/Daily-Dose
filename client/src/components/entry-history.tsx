import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TENTH_STEP_QUESTIONS } from "@/lib/questions";
import { Check, X, ChevronDown, ChevronUp, Calendar, FileText } from "lucide-react";
import { useState } from "react";
import type { DailyEntry } from "@shared/schema";

interface EntryHistoryProps {
  limit?: number;
}

export function EntryHistory({ limit }: EntryHistoryProps) {
  const { data: entries, isLoading } = useQuery<DailyEntry[]>({
    queryKey: ["/api/entries"],
  });

  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpanded = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Recent Entries
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="p-4 rounded-lg bg-muted/30">
              <Skeleton className="h-6 w-32 mb-2" />
              <Skeleton className="h-4 w-48" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  const displayEntries = limit ? entries?.slice(0, limit) : entries;

  if (!displayEntries?.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Entry History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No entries yet</p>
            <p className="text-sm mt-1">Complete your first daily check-in to see it here</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getAnswerCount = (entry: DailyEntry) => {
    let positive = 0;
    let total = 0;
    
    TENTH_STEP_QUESTIONS.forEach(q => {
      const value = entry[q.id as keyof DailyEntry];
      if (typeof value === 'boolean') {
        total++;
        const isPositive = q.yesIsNegative ? !value : value;
        if (isPositive) positive++;
      }
    });
    
    return { positive, total };
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          {limit ? "Recent Entries" : "Entry History"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {displayEntries.map((entry) => {
          const isExpanded = expandedIds.has(entry.id);
          const { positive, total } = getAnswerCount(entry);
          const percentage = Math.round((positive / total) * 100);
          
          return (
            <div
              key={entry.id}
              className="rounded-lg border bg-card hover-elevate overflow-visible"
            >
              <button
                onClick={() => toggleExpanded(entry.id)}
                className="w-full p-4 flex items-center justify-between gap-4 text-left"
                data-testid={`button-entry-${entry.id}`}
              >
                <div className="flex items-center gap-3">
                  <div className="text-center">
                    <p className="text-2xl font-bold">
                      {new Date(entry.entryDate + 'T12:00:00').getDate()}
                    </p>
                    <p className="text-xs text-muted-foreground uppercase">
                      {new Date(entry.entryDate + 'T12:00:00').toLocaleDateString('en-US', { month: 'short' })}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium">
                      {new Date(entry.entryDate + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' })}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge
                        variant={percentage >= 70 ? "default" : percentage >= 50 ? "secondary" : "outline"}
                        className="text-xs"
                      >
                        {positive}/{total} positive
                      </Badge>
                      {entry.notes && (
                        <Badge variant="outline" className="text-xs">
                          <FileText className="w-3 h-3 mr-1" />
                          Notes
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                )}
              </button>
              
              {isExpanded && (
                <div className="px-4 pb-4 pt-2 border-t space-y-3">
                  {TENTH_STEP_QUESTIONS.map(q => {
                    const value = entry[q.id as keyof DailyEntry];
                    if (typeof value !== 'boolean') return null;
                    const isPositive = q.yesIsNegative ? !value : value;
                    
                    return (
                      <div key={q.id} className="flex items-start gap-3">
                        <div className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${
                          isPositive ? 'bg-accent/10 text-accent' : 'bg-destructive/10 text-destructive'
                        }`}>
                          {isPositive ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <X className="w-3 h-3" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm">{q.question}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {value ? "Yes" : "No"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  
                  {entry.notes && (
                    <div className="pt-3 border-t">
                      <p className="text-sm font-medium mb-1">Notes</p>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                        {entry.notes}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
