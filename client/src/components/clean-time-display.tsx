import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import logoImage from "@assets/dailydoese_1769021877535.jpg";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface CleanTimeDisplayProps {
  sobrietyDate: string | null;
  className?: string;
}

export function CleanTimeDisplay({ sobrietyDate, className }: CleanTimeDisplayProps) {
  const [open, setOpen] = useState(false);
  const [inputDate, setInputDate] = useState(sobrietyDate?.split('T')[0] || "");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const mutation = useMutation({
    mutationFn: (date: string) => apiRequest("POST", "/api/profile", { sobrietyDate: date }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      toast({ title: "Clean date updated" });
      setOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Could not update clean date.", variant: "destructive" });
    }
  });

  if (!sobrietyDate) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const sobriety = new Date(sobrietyDate + 'T12:00:00');
  sobriety.setHours(0, 0, 0, 0);

  const diffTime = today.getTime() - sobriety.getTime();
  const diffDays = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));

  const years = Math.floor(diffDays / 365);
  const months = Math.floor((diffDays % 365) / 30);
  const days = diffDays % 30;

  return (
    <>
      <Card className={`glass-card border-0 shadow-sm overflow-hidden ${className}`} data-testid="card-clean-time">
        <CardContent className="p-6 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
          <div className="flex items-center gap-5 flex-wrap">
            <div className="w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0">
              <img src={logoImage} alt="Daily Dose" className="w-16 h-16 object-cover rounded-2xl ring-2 ring-black/20 dark:ring-white/20" />
            </div>
            <div className="flex-1 space-y-1">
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
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setInputDate(sobrietyDate?.split('T')[0] || ""); setOpen(true); }}
              className="text-xs text-muted-foreground hover:text-foreground gap-1.5 flex-shrink-0"
              data-testid="button-edit-clean-date"
            >
              <Pencil className="w-3 h-3" />
              Edit clean date
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit Clean Date</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Label htmlFor="clean-date-input">Your clean date</Label>
            <Input
              id="clean-date-input"
              type="date"
              value={inputDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setInputDate(e.target.value)}
              data-testid="input-clean-date"
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              onClick={() => inputDate && mutation.mutate(inputDate)}
              disabled={!inputDate || mutation.isPending}
              data-testid="button-save-clean-date"
            >
              {mutation.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
