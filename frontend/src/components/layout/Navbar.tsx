import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Radar, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { NAV_LINKS, ROUTES } from "@/constants/routes";
import { cn } from "@/utils/cn";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isDashboard = location.pathname === ROUTES.dashboard;

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 12);
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-300",
        scrolled || isDashboard ? "glass-panel border-b" : "border-b border-transparent",
      )}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link to={ROUTES.home} className="flex items-center gap-2 font-display text-lg font-semibold text-text">
          <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-ember to-signal text-ink">
            <Radar className="size-4.5" strokeWidth={2.4} />
          </span>
          Meridian
        </Link>

        {!isDashboard && (
          <div className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-text-muted transition-colors hover:text-text"
              >
                {link.label}
              </a>
            ))}
          </div>
        )}

        <div className="hidden items-center gap-3 md:flex">
          {isDashboard ? (
            <Button variant="secondary" size="sm" onClick={() => navigate(ROUTES.home)}>
              Back to overview
            </Button>
          ) : (
            <Button size="sm" onClick={() => navigate(ROUTES.dashboard)}>
              Start Discovering
            </Button>
          )}
        </div>

        <button
          type="button"
          className="flex size-10 items-center justify-center rounded-lg text-text md:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="glass-panel overflow-hidden border-t md:hidden"
          >
            <div className="flex flex-col gap-1 px-5 py-4">
              {!isDashboard &&
                NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-text-muted hover:bg-surface-hover hover:text-text"
                  >
                    {link.label}
                  </a>
                ))}
              <Button
                size="sm"
                className="mt-2"
                onClick={() => {
                  setMobileOpen(false);
                  navigate(isDashboard ? ROUTES.home : ROUTES.dashboard);
                }}
              >
                {isDashboard ? "Back to overview" : "Start Discovering"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
