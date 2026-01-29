import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import JFTPage from "@/pages/jft";
import SPADPage from "@/pages/spad";
import DailyInventory from "@/pages/daily-inventory";
import GratitudePage from "@/pages/gratitude";
import MorningCheckinPage from "@/pages/morning-checkin";
import SpotCheckinPage from "@/pages/spot-checkin";
import EmergencyResponsePage from "@/pages/emergency-response";
import HistoryPage from "@/pages/history";
import { MorningHistory, GratitudeHistory, NightlyHistory, InventoryHistory, EmergencyHistory } from "@/pages/history-detail";
import Login from "@/pages/login";
import Register from "@/pages/register";
import ForgotPassword from "@/pages/forgot-password";
import ResetPassword from "@/pages/reset-password";
import { Loader2 } from "lucide-react";

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <Switch>
      <Route path="/">
        {user ? <Dashboard /> : <Landing />}
      </Route>
      <Route path="/inventory">
        {user ? <DailyInventory /> : <Login />}
      </Route>
      <Route path="/gratitude">
        {user ? <GratitudePage /> : <Login />}
      </Route>
      <Route path="/morning">
        {user ? <MorningCheckinPage /> : <Login />}
      </Route>
      <Route path="/spot">
        {user ? <SpotCheckinPage /> : <Login />}
      </Route>
      <Route path="/emergency">
        {user ? <EmergencyResponsePage /> : <Login />}
      </Route>
      <Route path="/history">
        {user ? <HistoryPage /> : <Login />}
      </Route>
      <Route path="/history/morning">
        {user ? <MorningHistory /> : <Login />}
      </Route>
      <Route path="/history/gratitude">
        {user ? <GratitudeHistory /> : <Login />}
      </Route>
      <Route path="/history/nightly">
        {user ? <NightlyHistory /> : <Login />}
      </Route>
      <Route path="/history/inventory">
        {user ? <InventoryHistory /> : <Login />}
      </Route>
      <Route path="/history/emergency">
        {user ? <EmergencyHistory /> : <Login />}
      </Route>
      <Route path="/jft">
        <JFTPage />
      </Route>
      <Route path="/spad">
        <SPADPage />
      </Route>
      <Route path="/login">
        {user ? <Dashboard /> : <Login />}
      </Route>
      <Route path="/register">
        {user ? <Dashboard /> : <Register />}
      </Route>
      <Route path="/forgot-password">
        {user ? <Dashboard /> : <ForgotPassword />}
      </Route>
      <Route path="/reset-password">
        <ResetPassword />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="tenth-step-theme">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
