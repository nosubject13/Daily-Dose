import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowLeft, Clock, History } from "lucide-react";
import logoImage from "@assets/dailydoese_1769021877535.jpg";
import morningIcon from "@/assets/icons/morning-sunrise-3d.png";
import gratitudeIcon from "@/assets/icons/gratitude-heart-3d.png";
import nightlyIcon from "@/assets/icons/nightly-moon-3d.png";
import inventoryIcon from "@/assets/icons/inventory-checklist-3d.png";
import emergencyIcon from "@/assets/icons/emergency-response-3d.png";

const historyCategories = [
  {
    id: "morning",
    title: "Morning Check-In",
    description: "30 day response history",
    icon: morningIcon,
    href: "/history/morning",
    gradient: "from-amber-500/20 to-orange-500/20",
  },
  {
    id: "gratitude",
    title: "Gratitude List",
    description: "30 day response history",
    icon: gratitudeIcon,
    href: "/history/gratitude",
    gradient: "from-rose-500/20 to-pink-500/20",
  },
  {
    id: "nightly",
    title: "Nightly Check-In",
    description: "30 day response history",
    icon: nightlyIcon,
    href: "/history/nightly",
    gradient: "from-indigo-500/20 to-purple-500/20",
  },
  {
    id: "inventory",
    title: "10th Step Inventory",
    description: "30 day response history",
    icon: inventoryIcon,
    href: "/history/inventory",
    gradient: "from-emerald-500/20 to-teal-500/20",
  },
  {
    id: "emergency",
    title: "4th Step Emergency",
    description: "30 day response history",
    icon: emergencyIcon,
    href: "/history/emergency",
    gradient: "from-red-500/20 to-rose-500/20",
  },
];

export default function HistoryPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-muted/50 via-background to-background">
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="ghost" size="icon" data-testid="button-back-dashboard">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <img src={logoImage} alt="Daily Dose" className="w-8 h-8 rounded-lg shadow-lg" />
              <span className="font-semibold text-lg">History</span>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <History className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Your Recovery Journey</h1>
          <p className="text-muted-foreground text-lg">
            Review your progress and reflections from the past 30 days
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {historyCategories.map((category) => (
            <Link key={category.id} href={category.href}>
              <Card 
                className="group relative overflow-visible border-0 bg-card/50 backdrop-blur-sm hover-elevate cursor-pointer h-full"
                data-testid={`card-history-${category.id}`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${category.gradient} rounded-lg opacity-50 group-hover:opacity-70 transition-opacity`} />
                <CardContent className="relative p-6 flex flex-col items-center text-center space-y-4">
                  <div className="w-20 h-20 flex items-center justify-center">
                    <img 
                      src={category.icon} 
                      alt={category.title}
                      className="w-16 h-16 object-contain drop-shadow-lg group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-semibold text-lg">{category.title}</h3>
                    <div className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{category.description}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link href="/">
            <Button variant="outline" className="gap-2" data-testid="button-back-to-dashboard">
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
