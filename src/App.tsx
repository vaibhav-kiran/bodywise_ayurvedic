import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "./pages/Landing";
import Signup from "./pages/Signup";
import UserDetails from "./pages/UserDetails";
import PostureAnalysis from "./pages/PostureAnalysis";
import GaitAnalysis from "./pages/GaitAnalysis";
import Questionnaire from "./pages/Questionnaire";
import Results from "./pages/Results";
import Healing from "./pages/Healing";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/details" element={<UserDetails />} />
          <Route path="/posture" element={<PostureAnalysis />} />
          <Route path="/gait" element={<GaitAnalysis />} />
          <Route path="/questionnaire" element={<Questionnaire />} />
          <Route path="/results" element={<Results />} />
          <Route path="/healing" element={<Healing />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
