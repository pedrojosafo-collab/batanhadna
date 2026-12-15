import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import Home from "@/pages/Home";
import Lobby from "@/pages/Lobby";
import GameFinal from "@/pages/GameFinal";
import RoomLobby from "@/pages/RoomLobby";
import Manual from "@/pages/Manual";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/manual" component={Manual} />
      <Route path="/lobby" component={Lobby} />
      <Route path="/room/:roomCode" component={RoomLobby} />
      <Route path="/game/:roomCode" component={GameFinal} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
