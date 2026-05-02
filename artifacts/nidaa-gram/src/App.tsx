import { Switch, Route, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

import Dashboard from "@/pages/dashboard";
import Contacts from "@/pages/contacts";
import ContactDetail from "@/pages/contact-detail";
import Profile from "@/pages/profile";
import Logs from "@/pages/logs";
import DailyUpdate from "@/pages/daily-update";
import Settings from "@/pages/settings";
import Developer from "@/pages/developer";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false },
  },
});

function AppRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <DashboardLayout>
      <Component />
    </DashboardLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <Redirect to="/dashboard" />} />
      <Route path="/dashboard" component={() => <AppRoute component={Dashboard} />} />
      <Route path="/profile" component={() => <AppRoute component={Profile} />} />
      <Route path="/contacts" component={() => <AppRoute component={Contacts} />} />
      <Route path="/contacts/:id" component={() => <AppRoute component={ContactDetail} />} />
      <Route path="/logs" component={() => <AppRoute component={Logs} />} />
      <Route path="/daily-update" component={() => <AppRoute component={DailyUpdate} />} />
      <Route path="/settings" component={() => <AppRoute component={Settings} />} />
      <Route path="/developer" component={() => <AppRoute component={Developer} />} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <div dir="rtl" className="font-sans antialiased text-right bg-background min-h-screen">
            <Router />
          </div>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
