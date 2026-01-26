import { useState } from "react";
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
import { Loader2, ArrowLeft, Copy, Mail, Check, History, PenLine } from "lucide-react";
import { useLocation } from "wouter";
import { UserHeader } from "@/components/user-header";
import emergencyIcon from "@/assets/icons/emergency-response-3d.png";
import type { EmergencyResponse } from "@shared/schema";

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

function formatResponseText(response: EmergencyResponse): string {
  const date = new Date(response.entryDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  return `4th Step Emergency Response - ${date}

1. What happened?
${response.whatHappened || ''}

2. What am I feeling right now?
${response.currentFeelings || ''}

3. What part of me is threatened or activated?
${response.partThreatened || ''}

4. Where might I be dishonest, fearful, or self-centered?
${response.dishonestFearfulSelfCentered || ''}

5. What is my part and what is not my part?
${response.myPartNotMyPart || ''}

6. What would surrender look like here?
${response.surrenderLooksLike || ''}

7. What action supports my recovery today?
${response.recoveryAction || ''}
`;
}

interface SavedViewProps {
  response: EmergencyResponse;
  onNewResponse: () => void;
}

function SavedView({ response, onNewResponse }: SavedViewProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = formatResponseText(response);
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast({
      title: "Copied to clipboard",
      description: "Your response has been copied.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEmail = () => {
    const text = formatResponseText(response);
    const subject = encodeURIComponent(`4th Step Emergency Response - ${new Date(response.entryDate).toLocaleDateString()}`);
    const body = encodeURIComponent(text);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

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
              <div className="flex-1">
                <CardTitle className="text-2xl font-semibold">Response Saved</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {new Date(response.entryDate).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-wrap gap-2">
              <Button onClick={handleCopy} variant="outline" className="gap-2" data-testid="button-copy">
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copied!" : "Copy Text"}
              </Button>
              <Button onClick={handleEmail} variant="outline" className="gap-2" data-testid="button-email">
                <Mail className="w-4 h-4" />
                Email Response
              </Button>
              <Button onClick={() => setLocation("/emergency-history")} variant="outline" className="gap-2" data-testid="button-history">
                <History className="w-4 h-4" />
                View History
              </Button>
              <Button onClick={onNewResponse} variant="outline" className="gap-2" data-testid="button-new-response">
                <PenLine className="w-4 h-4" />
                New Response
              </Button>
            </div>

            <div className="space-y-6 pt-4">
              {questions.map((q) => {
                const key = q.id as keyof EmergencyResponse;
                const value = response[key];
                return (
                  <div key={q.id} className="space-y-2">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-semibold text-primary">{q.number}</span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{q.title}</p>
                        <p className="text-sm text-muted-foreground mt-1">{q.description}</p>
                      </div>
                    </div>
                    <div className="ml-11 p-4 rounded-lg bg-muted/30">
                      <p className="whitespace-pre-wrap">{value || <span className="text-muted-foreground italic">No response</span>}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default function EmergencyResponsePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [savedResponse, setSavedResponse] = useState<EmergencyResponse | null>(null);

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
    onSuccess: (data: EmergencyResponse) => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/emergency-responses"] });
      toast({
        title: "Response saved",
        description: "Your 4th Step emergency response has been recorded.",
      });
      setSavedResponse(data);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleNewResponse = () => {
    form.reset();
    setSavedResponse(null);
  };

  if (savedResponse) {
    return <SavedView response={savedResponse} onNewResponse={handleNewResponse} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      <UserHeader />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            className="gap-2"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
          <Button
            variant="ghost"
            onClick={() => setLocation("/emergency-history")}
            className="gap-2"
            data-testid="button-view-history"
          >
            <History className="w-4 h-4" />
            View History
          </Button>
        </div>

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
