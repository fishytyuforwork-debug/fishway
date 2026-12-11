import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Planner from "./pages/Planner";
import Privacy from "./pages/Privacy";
import Guide, { GuideIndex } from "./pages/Guide";
import OfflineNote from "./components/planner/OfflineNote";


function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Planner} />
      {/* 舊連結照樣用得 */}
      <Route path={"/planner"} component={Planner} />
      <Route path={"/calculator"} component={Planner} />
      <Route path={"/privacy"} component={Privacy} />
      <Route path={"/guide"} component={GuideIndex} />
      <Route path={"/guide/:slug"} component={Guide} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <OfflineNote />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
