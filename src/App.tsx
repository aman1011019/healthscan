import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BottomNav } from "@/components/ui/bottom-nav";
import { 
  Home as HomeIcon, 
  Calendar, 
  History, 
  Scan,
  Package
} from "lucide-react";

// Import pages
import Home from "./pages/Home";
import CalendarPage from "./pages/Calendar";
import HistoryPage from "./pages/History";
import ScannerPage from "./pages/Scanner";
import RefillPage from "./pages/Refill";

const queryClient = new QueryClient();

const App = () => {
  const [activeTab, setActiveTab] = useState("home");

  const navItems = [
    { id: "home", label: "Home", icon: HomeIcon },
    { id: "calendar", label: "Calendar", icon: Calendar },
    { id: "refill", label: "Refill", icon: Package },
    { id: "scanner", label: "Scanner", icon: Scan },
    { id: "history", label: "History", icon: History },
  ];

  const renderActiveTab = () => {
    switch (activeTab) {
      case "home":
        return <Home />;
      case "calendar":
        return <CalendarPage />;
      case "refill":
        return <RefillPage />;
      case "scanner":
        return <ScannerPage />;
      case "history":
        return <HistoryPage />;
      default:
        return <Home />;
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          {renderActiveTab()}
          <BottomNav
            items={navItems}
            activeItem={activeTab}
            onItemClick={setActiveTab}
          />
        </div>
        <Toaster />
        <Sonner />
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;