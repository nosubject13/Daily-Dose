import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { TENTH_STEP_QUESTIONS, type QuestionId } from "@/lib/questions";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Check, X, Loader2, CheckCircle2 } from "lucide-react";
import type { DailyEntry } from "@shared/schema";

interface DailyCheckinFormProps {
  existingEntry?: DailyEntry | null;
}

type AnswersState = Record<QuestionId, boolean | null>;
type ElaborationsState = Record<string, string>;

const initialAnswers: AnswersState = {
  wasResentful: null,
  wasDishonest: null,
  promptlyAdmittedWrong: null,
  owesApology: null,
  actedFromFear: null,
  keptSomethingSecret: null,
  thoughtOfOthers: null,
  wasKindAndLoving: null,
  reachedOutToRecovery: null,
  connectedWithHigherPower: null,
};

const getElaborationKey = (questionId: string) => `${questionId}Elaboration`;

function isWrongAnswer(questionId: QuestionId, answer: boolean | null): boolean {
  if (answer === null) return false;
  const question = TENTH_STEP_QUESTIONS.find(q => q.id === questionId);
  if (!question) return false;
  return question.yesIsNegative ? answer : !answer;
}

export function DailyCheckinForm({ existingEntry }: DailyCheckinFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [answers, setAnswers] = useState<AnswersState>(() => {
    if (existingEntry) {
      return {
        wasResentful: existingEntry.wasResentful,
        wasDishonest: existingEntry.wasDishonest,
        promptlyAdmittedWrong: existingEntry.promptlyAdmittedWrong,
        owesApology: existingEntry.owesApology,
        actedFromFear: existingEntry.actedFromFear,
        keptSomethingSecret: existingEntry.keptSomethingSecret,
        thoughtOfOthers: existingEntry.thoughtOfOthers,
        wasKindAndLoving: existingEntry.wasKindAndLoving,
        reachedOutToRecovery: existingEntry.reachedOutToRecovery,
        connectedWithHigherPower: existingEntry.connectedWithHigherPower,
      };
    }
    return initialAnswers;
  });

  const [elaborations, setElaborations] = useState<ElaborationsState>(() => {
    if (existingEntry) {
      return {
        wasResentfulElaboration: existingEntry.wasResentfulElaboration || "",
        wasDishonestElaboration: existingEntry.wasDishonestElaboration || "",
        promptlyAdmittedWrongElaboration: existingEntry.promptlyAdmittedWrongElaboration || "",
        owesApologyElaboration: existingEntry.owesApologyElaboration || "",
        actedFromFearElaboration: existingEntry.actedFromFearElaboration || "",
        keptSomethingSecretElaboration: existingEntry.keptSomethingSecretElaboration || "",
        thoughtOfOthersElaboration: existingEntry.thoughtOfOthersElaboration || "",
        wasKindAndLovingElaboration: existingEntry.wasKindAndLovingElaboration || "",
        reachedOutToRecoveryElaboration: existingEntry.reachedOutToRecoveryElaboration || "",
        connectedWithHigherPowerElaboration: existingEntry.connectedWithHigherPowerElaboration || "",
      };
    }
    return {} as ElaborationsState;
  });
  
  const [notes, setNotes] = useState(existingEntry?.notes || "");

  const mutation = useMutation({
    mutationFn: async (data: { answers: AnswersState; elaborations: ElaborationsState; notes: string }) => {
      const today = new Date().toISOString().split('T')[0];
      return apiRequest(existingEntry ? "PATCH" : "POST", "/api/entries", {
        entryDate: today,
        ...data.answers,
        ...data.elaborations,
        notes: data.notes,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/entries/today"] });
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/entries"] });
      toast({
        title: "Entry saved",
        description: "Your tenth step has been recorded for today.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save your entry. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAnswerChange = (questionId: QuestionId, value: boolean) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    if (!isWrongAnswer(questionId, value)) {
      const elaborationKey = getElaborationKey(questionId);
      setElaborations(prev => ({ ...prev, [elaborationKey]: "" }));
    }
  };

  const handleElaborationChange = (questionId: string, value: string) => {
    const elaborationKey = getElaborationKey(questionId);
    setElaborations(prev => ({ ...prev, [elaborationKey]: value }));
  };

  const allAnswered = Object.values(answers).every(a => a !== null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAnswered) {
      toast({
        title: "Incomplete",
        description: "Please answer all questions before submitting.",
        variant: "destructive",
      });
      return;
    }
    mutation.mutate({ answers, elaborations, notes });
  };

  if (existingEntry && !mutation.isSuccess) {
    return (
      <Card>
        <CardContent className="p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-accent" />
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-lg">Today's Check-In Complete</h3>
            <p className="text-muted-foreground">
              You've already completed your tenth step for today. Great work staying accountable!
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => setAnswers({
              wasResentful: existingEntry.wasResentful,
              wasDishonest: existingEntry.wasDishonest,
              promptlyAdmittedWrong: existingEntry.promptlyAdmittedWrong,
              owesApology: existingEntry.owesApology,
              actedFromFear: existingEntry.actedFromFear,
              keptSomethingSecret: existingEntry.keptSomethingSecret,
              thoughtOfOthers: existingEntry.thoughtOfOthers,
              wasKindAndLoving: existingEntry.wasKindAndLoving,
              reachedOutToRecovery: existingEntry.reachedOutToRecovery,
              connectedWithHigherPower: existingEntry.connectedWithHigherPower,
            })}
            data-testid="button-edit-entry"
          >
            Edit Today's Entry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <span>Daily Tenth Step</span>
          <span className="text-sm font-normal text-muted-foreground">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            {TENTH_STEP_QUESTIONS.map((q) => {
              const showElaboration = isWrongAnswer(q.id, answers[q.id]);
              const elaborationKey = getElaborationKey(q.id);
              
              return (
                <div key={q.id} className="p-4 rounded-lg bg-muted/30 space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-sm font-medium flex items-center justify-center">
                      {q.number}
                    </span>
                    <Label className="text-sm leading-relaxed cursor-pointer flex-1">
                      {q.question}
                    </Label>
                  </div>
                  <RadioGroup
                    value={answers[q.id] === null ? "" : answers[q.id] ? "yes" : "no"}
                    onValueChange={(val) => handleAnswerChange(q.id, val === "yes")}
                    className="flex gap-4 pl-9"
                  >
                    <div className="flex items-center gap-2">
                      <RadioGroupItem
                        value="yes"
                        id={`${q.id}-yes`}
                        data-testid={`radio-${q.id}-yes`}
                      />
                      <Label htmlFor={`${q.id}-yes`} className="text-sm cursor-pointer flex items-center gap-1">
                        <Check className="w-4 h-4 text-accent" />
                        Yes
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <RadioGroupItem
                        value="no"
                        id={`${q.id}-no`}
                        data-testid={`radio-${q.id}-no`}
                      />
                      <Label htmlFor={`${q.id}-no`} className="text-sm cursor-pointer flex items-center gap-1">
                        <X className="w-4 h-4 text-destructive" />
                        No
                      </Label>
                    </div>
                  </RadioGroup>
                  
                  {showElaboration && (
                    <div className="pl-9 pt-2">
                      <Textarea
                        placeholder="Please elaborate..."
                        value={elaborations[elaborationKey] || ""}
                        onChange={(e) => handleElaborationChange(q.id, e.target.value)}
                        className="min-h-[80px] resize-none bg-background"
                        data-testid={`textarea-elaboration-${q.id}`}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes (optional)</Label>
            <Textarea
              id="notes"
              placeholder="Any thoughts or reflections you'd like to record..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[100px] resize-none"
              data-testid="textarea-notes"
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={mutation.isPending || !allAnswered}
            data-testid="button-submit-entry"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Today's Entry"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
