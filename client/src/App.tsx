import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "@/pages/landing";
import AuthPage from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import ProjectDetails from "@/pages/project-details";
import Account from "@/pages/account";
import NotFound from "@/pages/not-found";
import { useUser } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

function Router() {
  const { data: user, isLoading } = useUser();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/auth" component={AuthPage} />
      
      {/* Protected Routes - simple redirect logic could be added here or inside pages */}
      <Route path="/dashboard">
        {user ? <Dashboard /> : <AuthPage />}
      </Route>
      <Route path="/projects/:id">
        {user ? <ProjectDetails /> : <AuthPage />}
      </Route>
      <Route path="/account">
        {user ? <Account /> : <AuthPage />}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
