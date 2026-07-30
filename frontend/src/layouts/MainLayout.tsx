import { Outlet } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Toaster } from "@/components/ui/Toaster";

export function MainLayout() {
  return (
    <div className="min-h-screen bg-ink text-text">
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Toaster />
    </div>
  );
}
