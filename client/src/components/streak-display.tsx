import { Flame, Trophy } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface StreakDisplayProps {
  currentStreak: number;
  longestStreak: number;
  className?: string;
}

export function StreakDisplay({ currentStreak, longestStreak, className }: StreakDisplayProps) {
  return (
    <div className={`grid grid-cols-2 gap-4 ${className}`}>
      <Card className="glass-card border-0 shadow-sm hover-elevate" data-testid="card-current-streak">
        <CardContent className="p-5 bg-gradient-to-br from-accent/10 to-transparent">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="w-11 h-11 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0 shadow-sm">
              <Flame className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Current Streak</p>
              <p className="text-2xl font-bold text-foreground" data-testid="text-current-streak">{currentStreak} <span className="text-sm font-normal text-muted-foreground">days</span></p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="glass-card border-0 shadow-sm hover-elevate" data-testid="card-best-streak">
        <CardContent className="p-5 bg-gradient-to-br from-chart-4/10 to-transparent">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="w-11 h-11 rounded-xl bg-chart-4/20 flex items-center justify-center flex-shrink-0 shadow-sm">
              <Trophy className="w-5 h-5 text-chart-4" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Best Streak</p>
              <p className="text-2xl font-bold text-foreground" data-testid="text-longest-streak">{longestStreak} <span className="text-sm font-normal text-muted-foreground">days</span></p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
