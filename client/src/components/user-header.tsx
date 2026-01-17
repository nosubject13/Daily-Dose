import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Sparkles, LogOut, Loader2 } from "lucide-react";

export function UserHeader() {
  const { user, logout, isLoggingOut } = useAuth();

  const getInitials = () => {
    if (user?.username) {
      return user.username.slice(0, 2).toUpperCase();
    }
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  const getDisplayName = () => {
    if (user?.username) {
      return user.username;
    }
    if (user?.email) {
      return user.email.split("@")[0];
    }
    return "User";
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg hidden sm:block">Tenth Step</span>
          </div>
          
          <div className="flex items-center gap-2">
            <ThemeToggle />
            
            <div className="flex items-center gap-3 pl-2 border-l">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium" data-testid="text-username">
                  {getDisplayName()}
                </p>
                <p className="text-xs text-muted-foreground">Welcome back</p>
              </div>
              
              <Avatar className="w-8 h-8">
                <AvatarFallback className="text-xs bg-primary/10">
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
