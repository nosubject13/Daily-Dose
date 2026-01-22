import { Card, CardContent } from "@/components/ui/card";
import logoImage from "@assets/dailydoese_1769021877535.jpg";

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
    <Card className={`glass-card border-0 shadow-sm overflow-hidden ${className}`} data-testid="card-clean-time">
      <CardContent className="p-6 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
        <div className="flex items-center gap-5 flex-wrap">
          <div className="w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0 shadow-sm">
            <img src={logoImage} alt="Daily Dose" className="w-16 h-16 object-cover rounded-2xl shadow-2xl ring-2 ring-black/20 dark:ring-white/20" style={{ filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.5))', transform: 'translateY(-2px)' }} />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Clean Time</p>
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-4xl font-bold text-foreground" data-testid="text-clean-days">
                {diffDays.toLocaleString()}
              </span>
              <span className="text-lg font-medium text-muted-foreground">days</span>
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
