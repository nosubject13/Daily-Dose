import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { UserHeader } from "@/components/user-header";
import emergencyIcon from "@/assets/icons/emergency-response-3d.png";

const emergencyResponseSchema = z.object({
  whatHappened: z.string().min(1, "Please describe what happened"),
  currentFeelings: z.string().min(1, "Please identify your feelings"),
  partThreatened: z.string().min(1, "Please identify what's activated"),
  dishonestFearfulSelfCentered: z.string().min(1, "Please reflect on this question"),
  myPartNotMyPart: z.string().min(1, "Please identify your part and what's not"),
  surrenderLooksLike: z.string().min(1, "Please describe what surrender looks like"),
  recoveryAction: z.string().min(1, "Please identify an action for recovery"),
});

type EmergencyResponseForm = z.infer<typeof emergencyResponseSchema>;

const questions = [
  {
    id: "whatHappened",
    number: 1,
    title: "What happened?",
    description: "Just the facts. No editorials. Who, what, where.",
    placeholder: "Describe the situation objectively..."
  },
  {
    id: "currentFeelings",
    number: 2,
    title: "What am I feeling right now?",
    description: "Resentment, fear, shame, anger, jealousy, grief, confusion.",
    placeholder: "Name your feelings..."
  },
  {
    id: "partThreatened",
    number: 3,
    title: "What part of me is threatened or activated?",
    description: "Ego, self-esteem, security, control, approval, safety, belonging.",
    placeholder: "Identify what feels threatened..."
  },
  {
    id: "dishonestFearfulSelfCentered",
    number: 4,
    title: "Where might I be dishonest, fearful, or self-centered?",
    description: "Not an indictment. A flashlight.",
    placeholder: "Shine a light on your patterns..."
  },
  {
    id: "myPartNotMyPart",
    number: 5,
    title: "What is my part and what is not my part?",
    description: "One sentence each. Keep it grounded in behavior, not character.",
    placeholder: "My part: ... / Not my part: ..."
  },
  {
    id: "surrenderLooksLike",
    number: 6,
    title: "What would surrender look like here?",
    description: "Pause, prayer, call someone, let it pass, set a boundary.",
    placeholder: "Describe an act of surrender..."
  },
  {
    id: "recoveryAction",
    number: 7,
    title: "What action supports my recovery today?",
    description: "Not justice. Not winning. Recovery.",
    placeholder: "One recovery-focused action..."
  },
];

export default function EmergencyResponsePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<EmergencyResponseForm>({
    resolver: zodResolver(emergencyResponseSchema),
    defaultValues: {
      whatHappened: "",
      currentFeelings: "",
      partThreatened: "",
      dishonestFearfulSelfCentered: "",
      myPartNotMyPart: "",
      surrenderLooksLike: "",
      recoveryAction: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: EmergencyResponseForm) => {
      const res = await apiRequest("POST", "/api/emergency-response", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/history/emergency"] });
      toast({
        title: "Response saved",
        description: "Your 4th Step emergency response has been recorded.",
      });
      setLocation("/history/emergency");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      <UserHeader />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button
          variant="ghost"
          onClick={() => setLocation("/")}
          className="mb-6 gap-2"
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Button>

        <Card className="glass-card border-0 shadow-lg">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-lg" style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}>
                <img src={emergencyIcon} alt="4th Step Emergency Response" className="w-full h-full object-cover" />
              </div>
              <CardTitle className="text-2xl font-semibold">4th Step Emergency Response</CardTitle>
            </div>
            <p className="text-muted-foreground leading-relaxed">When you're activated, work through these questions to find clarity and peace.</p>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-8">
                {questions.map((q) => (
                  <FormField
                    key={q.id}
                    control={form.control}
                    name={q.id as keyof EmergencyResponseForm}
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                            <span className="text-sm font-semibold text-primary">{q.number}</span>
                          </div>
                          <div className="flex-1">
                            <FormLabel className="text-base font-medium">{q.title}</FormLabel>
                            <p className="text-sm text-muted-foreground mt-1">{q.description}</p>
                          </div>
                        </div>
                        <FormControl>
                          <Textarea
                            placeholder={q.placeholder}
                            className="min-h-[100px] resize-none"
                            {...field}
                            data-testid={`input-${q.id}`}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}

                <Button
                  type="submit"
                  className="w-full btn-glow"
                  disabled={mutation.isPending}
                  data-testid="button-submit-emergency"
                >
                  {mutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Response"
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
