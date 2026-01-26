import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserHeader } from "@/components/user-header";
import { ArrowLeft, Copy, Mail, Check, ChevronDown, ChevronUp, PenLine, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import emergencyIcon from "@/assets/icons/emergency-response-3d.png";
import type { EmergencyResponse } from "@shared/schema";

const questions = [
  { id: "whatHappened", number: 1, title: "What happened?" },
  { id: "currentFeelings", number: 2, title: "What am I feeling right now?" },
  { id: "partThreatened", number: 3, title: "What part of me is threatened or activated?" },
  { id: "dishonestFearfulSelfCentered", number: 4, title: "Where might I be dishonest, fearful, or self-centered?" },
  { id: "myPartNotMyPart", number: 5, title: "What is my part and what is not my part?" },
  { id: "surrenderLooksLike", number: 6, title: "What would surrender look like here?" },
  { id: "recoveryAction", number: 7, title: "What action supports my recovery today?" },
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

function ResponseCard({ response }: { response: EmergencyResponse }) {
  const { toast } = useToast();
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = formatResponseText(response);
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast({
      title: "Copied to clipboard",
      description: "Response has been copied.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEmail = (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = formatResponseText(response);
    const subject = encodeURIComponent(`4th Step Emergency Response - ${new Date(response.entryDate).toLocaleDateString()}`);
    const body = encodeURIComponent(text);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const date = new Date(response.entryDate);
  const formattedDate = date.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  return (
    <Card className="glass-card border-0 shadow-md hover-elevate transition-all">
      <CardHeader 
        className="cursor-pointer pb-3" 
        onClick={() => setExpanded(!expanded)}
        data-testid={`card-response-${response.id}`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base font-medium">{formattedDate}</CardTitle>
              <p className="text-sm text-muted-foreground line-clamp-1">
                {response.whatHappened?.substring(0, 60)}...
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleCopy}
              data-testid={`button-copy-${response.id}`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleEmail}
              data-testid={`button-email-${response.id}`}
            >
              <Mail className="w-4 h-4" />
            </Button>
            {expanded ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
          </div>
        </div>
      </CardHeader>
      
      {expanded && (
        <CardContent className="pt-0 space-y-4">
          {questions.map((q) => {
            const key = q.id as keyof EmergencyResponse;
            const value = response[key];
            if (!value) return null;
            return (
              <div key={q.id} className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                    {q.number}
                  </span>
                  <p className="text-sm font-medium">{q.title}</p>
                </div>
                <p className="ml-8 text-sm text-muted-foreground whitespace-pre-wrap">{value}</p>
              </div>
            );
          })}
        </CardContent>
      )}
    </Card>
  );
}

export default function EmergencyHistoryPage() {
  const [, setLocation] = useLocation();

  const { data: responses, isLoading } = useQuery<EmergencyResponse[]>({
    queryKey: ["/api/emergency-responses"],
  });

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
            onClick={() => setLocation("/emergency-response")}
            className="gap-2"
            data-testid="button-new-response"
          >
            <PenLine className="w-4 h-4" />
            New Response
          </Button>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-lg" style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}>
            <img src={emergencyIcon} alt="4th Step Emergency Response" className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">Response History</h1>
            <p className="text-muted-foreground">Your past 4th Step Emergency Responses</p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="glass-card border-0 shadow-md animate-pulse">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-muted" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-muted rounded w-1/3" />
                      <div className="h-3 bg-muted rounded w-2/3" />
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : responses && responses.length > 0 ? (
          <div className="space-y-4">
            {responses.map((response) => (
              <ResponseCard key={response.id} response={response} />
            ))}
          </div>
        ) : (
          <Card className="glass-card border-0 shadow-md">
            <CardContent className="py-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground mb-4">No responses yet</p>
              <Button onClick={() => setLocation("/emergency-response")} data-testid="button-first-response">
                Create Your First Response
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
