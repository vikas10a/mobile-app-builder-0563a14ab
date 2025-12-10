import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { BottomNavigation } from "./BottomNavigation";
import OfflineStatusBanner from "./OfflineStatusBanner";

export const Layout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      
      <main className="flex-1 pb-20 md:pb-4">
        <div className="container mx-auto px-4 pt-4">
          <OfflineStatusBanner />
        </div>
        <Outlet />
      </main>

      <BottomNavigation />
    </div>
  );
};
