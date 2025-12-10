import { Home, Camera, History, User, Settings } from "lucide-react";
import { NavLink } from "./NavLink";

export function BottomNavigation() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-around px-4">
        <NavLink
          to="/dashboard"
          className="flex flex-col items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          activeClassName="text-primary"
        >
          <Home className="h-5 w-5" />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/capture"
          className="flex flex-col items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          activeClassName="text-primary"
        >
          <Camera className="h-5 w-5" />
          <span>Capture</span>
        </NavLink>

        <NavLink
          to="/history"
          className="flex flex-col items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          activeClassName="text-primary"
        >
          <History className="h-5 w-5" />
          <span>History</span>
        </NavLink>

        <NavLink
          to="/profile"
          className="flex flex-col items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          activeClassName="text-primary"
        >
          <User className="h-5 w-5" />
          <span>Profile</span>
        </NavLink>

        <NavLink
          to="/settings"
          className="flex flex-col items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          activeClassName="text-primary"
        >
          <Settings className="h-5 w-5" />
          <span>Settings</span>
        </NavLink>
      </div>
    </nav>
  );
}
