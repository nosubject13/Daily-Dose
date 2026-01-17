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
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-chart-3/10 flex items-center justify-center flex-shrink-0">
              <Flame className="w-5 h-5 text-chart-3" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Current Streak</p>
              <p className="text-2xl font-bold" data-testid="text-current-streak">{currentStreak}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-chart-4/10 flex items-center justify-center flex-shrink-0">
              <Trophy className="w-5 h-5 text-chart-4" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Longest Streak</p>
              <p className="text-2xl font-bold" data-testid="text-longest-streak">{longestStreak}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
