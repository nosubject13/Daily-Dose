import { Switch, Route, useLocation } from "wouter";
import { Suspense, lazy, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

const NotFound = lazy(() => import("@/pages/not-found"));
const Landing = lazy(() => import("@/pages/landing"));
const Dashboard = lazy(() => import("@/pages/dashboard"));
const JFTPage = lazy(() => import("@/pages/jft"));
const SPADPage = lazy(() => import("@/pages/spad"));
const DailyInventory = lazy(() => import("@/pages/daily-inventory"));
const GratitudePage = lazy(() => import("@/pages/gratitude"));
const MorningCheckinPage = lazy(() => import("@/pages/morning-checkin"));
const SpotCheckinPage = lazy(() => import("@/pages/spot-checkin"));
const EmergencyResponsePage = lazy(() => import("@/pages/emergency-response"));
const HistoryPage = lazy(() => import("@/pages/history"));
const HistoryDetail = lazy(() => import("@/pages/history-detail"));
const Login = lazy(() => import("@/pages/login"));
const Register = lazy(() => import("@/pages/register"));
const ForgotPassword = lazy(() => import("@/pages/forgot-password"));
const ResetPassword = lazy(() => import("@/pages/reset-password"));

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

function LazyRoute({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<LoadingScreen />}>{children}</Suspense>;
}

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  return null;
}

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <>
    <ScrollToTop />
    <Switch>
      <Route path="/">
        <LazyRoute>{user ? <Dashboard /> : <Landing />}</LazyRoute>
      </Route>
      <Route path="/inventory">
        <LazyRoute>{user ? <DailyInventory /> : <Login />}</LazyRoute>
      </Route>
      <Route path="/gratitude">
        <LazyRoute>{user ? <GratitudePage /> : <Login />}</LazyRoute>
      </Route>
      <Route path="/morning">
        <LazyRoute>{user ? <MorningCheckinPage /> : <Login />}</LazyRoute>
      </Route>
      <Route path="/spot">
        <LazyRoute>{user ? <SpotCheckinPage /> : <Login />}</LazyRoute>
      </Route>
      <Route path="/emergency">
        <LazyRoute>{user ? <EmergencyResponsePage /> : <Login />}</LazyRoute>
      </Route>
      <Route path="/history">
        <LazyRoute>{user ? <HistoryPage /> : <Login />}</LazyRoute>
      </Route>
      <Route path="/history/morning">
        <LazyRoute>{user ? <HistoryDetail type="morning" /> : <Login />}</LazyRoute>
      </Route>
      <Route path="/history/gratitude">
        <LazyRoute>{user ? <HistoryDetail type="gratitude" /> : <Login />}</LazyRoute>
      </Route>
      <Route path="/history/nightly">
        <LazyRoute>{user ? <HistoryDetail type="nightly" /> : <Login />}</LazyRoute>
      </Route>
      <Route path="/history/inventory">
        <LazyRoute>{user ? <HistoryDetail type="inventory" /> : <Login />}</LazyRoute>
      </Route>
      <Route path="/history/emergency">
        <LazyRoute>{user ? <HistoryDetail type="emergency" /> : <Login />}</LazyRoute>
      </Route>
      <Route path="/jft">
        <LazyRoute><JFTPage /></LazyRoute>
      </Route>
      <Route path="/spad">
        <LazyRoute><SPADPage /></LazyRoute>
      </Route>
      <Route path="/login">
        <LazyRoute>{user ? <Dashboard /> : <Login />}</LazyRoute>
      </Route>
      <Route path="/register">
        <LazyRoute>{user ? <Dashboard /> : <Register />}</LazyRoute>
      </Route>
      <Route path="/forgot-password">
        <LazyRoute>{user ? <Dashboard /> : <ForgotPassword />}</LazyRoute>
      </Route>
      <Route path="/reset-password">
        <LazyRoute><ResetPassword /></LazyRoute>
      </Route>
      <Route>
        <LazyRoute><NotFound /></LazyRoute>
      </Route>
    </Switch>
    </>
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
