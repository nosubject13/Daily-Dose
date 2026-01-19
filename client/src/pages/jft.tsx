import { UserHeader } from "@/components/user-header";
import { JustForToday } from "@/components/just-for-today";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

export default function JFTPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30 pb-8">
      <UserHeader />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        <div className="space-y-6">
          <Button variant="ghost" onClick={() => setLocation("/")} className="gap-2" data-testid="button-back">
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
          <JustForToday />
        </div>
      </main>
    </div>
  );
}
