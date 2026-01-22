import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/theme-toggle";
import { LogOut, Loader2 } from "lucide-react";
import { Link } from "wouter";
import logoImage from "@assets/dailydoese_1769021877535.jpg";

export function UserHeader() {
  const { user, logout, isLoggingOut } = useAuth();

  const getInitials = () => {
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  const getDisplayName = () => {
    if (user?.email) {
      return user.email.split("@")[0];
    }
    return "User";
  };

  return (
    <header className="sticky top-0 z-50 glass-subtle border-b border-border/50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link href="/" data-testid="link-home" className="flex items-center gap-3 hover-elevate rounded-lg px-2 py-1 -ml-2 cursor-pointer transition-all">
            <img src={logoImage} alt="Daily Dose" className="w-9 h-9 rounded-xl shadow-2xl ring-2 ring-black/20 dark:ring-white/20" style={{ filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.5))', transform: 'translateY(-2px)' }} />
            <span className="font-semibold text-lg hidden sm:block tracking-tight">Daily Dose</span>
          </Link>
          
          <div className="flex items-center gap-3">
            <ThemeToggle />
            
            <div className="flex items-center gap-3 pl-3 border-l border-border/50">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium" data-testid="text-username">
                  {getDisplayName()}
                </p>
                <p className="text-xs text-muted-foreground">Welcome back</p>
              </div>
              
              <Avatar className="w-9 h-9 ring-2 ring-primary/10">
                <AvatarFallback className="text-sm font-medium bg-gradient-to-br from-primary/20 to-accent/20 text-foreground">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => logout()}
                disabled={isLoggingOut}
                data-testid="button-logout"
                title="Sign out"
              >
                {isLoggingOut ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogOut className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
