import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Loader2, Sparkles } from "lucide-react";

interface SobrietyDateSetupProps {
  currentDate?: string | null;
  onComplete?: () => void;
}

export function SobrietyDateSetup({ currentDate, onComplete }: SobrietyDateSetupProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [date, setDate] = useState(currentDate || "");
  const [isEditing, setIsEditing] = useState(!currentDate);

  const mutation = useMutation({
    mutationFn: async (sobrietyDate: string) => {
      return apiRequest("PATCH", "/api/profile", { sobrietyDate });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      toast({
        title: "Sobriety date saved",
        description: "Your clean time will now be displayed on your dashboard.",
      });
      setIsEditing(false);
      onComplete?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save your sobriety date. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) {
      toast({
        title: "Required",
        description: "Please select your sobriety date.",
        variant: "destructive",
      });
      return;
    }
    
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate > today) {
      toast({
        title: "Invalid date",
        description: "Sobriety date cannot be in the future.",
        variant: "destructive",
      });
      return;
    }
    
    mutation.mutate(date);
  };

  if (!isEditing && currentDate) {
    return (
      <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">Sobriety Date</p>
            <p className="text-sm text-muted-foreground">
              {new Date(currentDate).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsEditing(true)}
          data-testid="button-edit-sobriety-date"
        >
          Edit
        </Button>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">Set Your Sobriety Date</CardTitle>
            <CardDescription>
              We'll calculate and display your clean time
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sobriety-date">When did your recovery journey begin?</Label>
            <Input
              id="sobriety-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
              className="max-w-xs"
              data-testid="input-sobriety-date"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={mutation.isPending} data-testid="button-save-sobriety-date">
              {mutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Date"
              )}
            </Button>
            {currentDate && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setDate(currentDate);
                  setIsEditing(false);
                }}
                data-testid="button-cancel-sobriety-date"
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
