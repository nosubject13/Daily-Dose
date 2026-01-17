import { Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface CleanTimeDisplayProps {
  sobrietyDate: string | null;
  className?: string;
}

export function CleanTimeDisplay({ sobrietyDate, className }: CleanTimeDisplayProps) {
  if (!sobrietyDate) {
    return null;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const sobriety = new Date(sobrietyDate);
  sobriety.setHours(0, 0, 0, 0);
  
  const diffTime = today.getTime() - sobriety.getTime();
  const diffDays = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
  
  const years = Math.floor(diffDays / 365);
  const months = Math.floor((diffDays % 365) / 30);
  const days = diffDays % 30;

  return (
    <Card className={`bg-gradient-to-br from-primary/10 via-accent/5 to-background border-primary/20 ${className}`}>
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-7 h-7 text-primary" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">Clean Time</p>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-3xl font-bold text-primary" data-testid="text-clean-days">
                {diffDays.toLocaleString()}
              </span>
              <span className="text-lg text-muted-foreground">days</span>
            </div>
            {diffDays >= 30 && (
              <p className="text-sm text-muted-foreground" data-testid="text-clean-breakdown">
                {years > 0 && `${years} year${years !== 1 ? 's' : ''}, `}
                {months > 0 && `${months} month${months !== 1 ? 's' : ''}, `}
                {days} day{days !== 1 ? 's' : ''}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
