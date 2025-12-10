import { Menu, Wifi, WifiOff } from "lucide-react";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";
import { NavLink } from "./NavLink";
import { useOfflineSync } from "@/contexts/OfflineSyncContext";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const { isOnline, pendingCount } = useOfflineSync();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <nav className="mt-6 flex flex-col gap-2">
                <NavLink
                  to="/dashboard"
                  className="rounded-md px-4 py-2 text-sm hover:bg-accent"
                  activeClassName="bg-accent font-medium"
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/capture"
                  className="rounded-md px-4 py-2 text-sm hover:bg-accent"
                  activeClassName="bg-accent font-medium"
                >
                  Capture Image
                </NavLink>
                <NavLink
                  to="/upload"
                  className="rounded-md px-4 py-2 text-sm hover:bg-accent"
                  activeClassName="bg-accent font-medium"
                >
                  Upload Image
                </NavLink>
                <NavLink
                  to="/history"
                  className="rounded-md px-4 py-2 text-sm hover:bg-accent"
                  activeClassName="bg-accent font-medium"
                >
                  History
                </NavLink>
                <NavLink
                  to="/profile"
                  className="rounded-md px-4 py-2 text-sm hover:bg-accent"
                  activeClassName="bg-accent font-medium"
                >
                  Profile
                </NavLink>
                <NavLink
                  to="/settings"
                  className="rounded-md px-4 py-2 text-sm hover:bg-accent"
                  activeClassName="bg-accent font-medium"
                >
                  Settings
                </NavLink>
                <NavLink
                  to="/about"
                  className="rounded-md px-4 py-2 text-sm hover:bg-accent"
                  activeClassName="bg-accent font-medium"
                >
                  About
                </NavLink>
                <NavLink
                  to="/help"
                  className="rounded-md px-4 py-2 text-sm hover:bg-accent"
                  activeClassName="bg-accent font-medium"
                >
                  Help & Guide
                </NavLink>
              </nav>
            </SheetContent>
          </Sheet>

          <h1 className="text-lg font-semibold">Image2Biomass</h1>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          
          <div className="flex items-center gap-1 text-xs">
            {isOnline ? (
              <Wifi className="h-4 w-4 text-primary" />
            ) : (
              <WifiOff className="h-4 w-4 text-destructive" />
            )}
            {pendingCount > 0 && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                {pendingCount}
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
