import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlowOrbs } from "@/components/ui/GlowOrbs";
import { ROUTES } from "@/constants/routes";
import { fadeInUp } from "@/animations/variants";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="relative flex min-h-screen items-center justify-center px-5">
      <GlowOrbs className="opacity-40" />
      <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="relative text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-ember/15 to-signal/15 text-ember-soft">
          <Compass className="size-7" />
        </div>
        <p className="mt-6 font-mono text-sm text-text-faint">404</p>
        <h1 className="mt-2 font-display text-3xl font-medium text-text">Off the map</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm text-text-muted">
          This coordinate doesn't exist in Meridian. Let's get you back to familiar signal.
        </p>
        <Button className="mt-8" onClick={() => navigate(ROUTES.home)}>
          Back to home
        </Button>
      </motion.div>
    </div>
  );
}
