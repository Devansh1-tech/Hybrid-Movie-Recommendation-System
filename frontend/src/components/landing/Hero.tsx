import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Play } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlowOrbs } from "@/components/ui/GlowOrbs";
import { ROUTES } from "@/constants/routes";
import { EASE_SIGNATURE } from "@/animations/variants";

/**
 * Signature hero visual: two signals — "your taste" (ember) and "audience
 * data" (cyan) — drawn as converging threads that meet at a single point,
 * which is the literal idea of a hybrid recommender rendered as a picture.
 */
function SignalConvergence() {
  return (
    <svg
      viewBox="0 0 640 360"
      fill="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="emberLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e9a23b" stopOpacity="0" />
          <stop offset="100%" stopColor="#e9a23b" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="signalLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#37d6c4" stopOpacity="0" />
          <stop offset="100%" stopColor="#37d6c4" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      <motion.path
        d="M -20 90 C 160 90, 220 250, 340 220 S 520 190, 620 200"
        stroke="url(#emberLine)"
        strokeWidth="2"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.8, ease: EASE_SIGNATURE, delay: 0.2 }}
      />
      <motion.path
        d="M -20 300 C 160 300, 230 180, 340 210 S 520 200, 620 200"
        stroke="url(#signalLine)"
        strokeWidth="2"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.8, ease: EASE_SIGNATURE, delay: 0.4 }}
      />

      <motion.circle
        cx="340"
        cy="215"
        r="5"
        fill="#f2c07a"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 1.6, 1], opacity: 1 }}
        transition={{ duration: 0.6, delay: 1.8, ease: "easeOut" }}
      />
      <motion.circle
        cx="340"
        cy="215"
        r="14"
        stroke="#f2c07a"
        strokeWidth="1"
        fill="none"
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
        transition={{ duration: 1.6, delay: 1.9, repeat: Infinity, ease: "easeOut" }}
      />
    </svg>
  );
}

export function Hero() {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden pt-40 pb-28 sm:pt-48 sm:pb-36">
      <GlowOrbs />
      <SignalConvergence />

      <div className="relative mx-auto max-w-4xl px-5 text-center sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface/60 px-4 py-1.5 font-mono text-xs text-text-muted backdrop-blur"
        >
          <span className="size-1.5 rounded-full bg-success animate-pulse-soft" />
          Hybrid engine · content + collaborative signal, live
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease: EASE_SIGNATURE }}
          className="mt-7 font-display text-5xl font-medium leading-[1.05] tracking-tight text-text sm:text-7xl"
        >
          Where your taste
          <br />
          meets{" "}
          <span className="hybrid-gradient-text italic">the signal</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.2, ease: EASE_SIGNATURE }}
          className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-text-muted"
        >
          Meridian reads what you love and what people like you love, then finds the exact point
          where those two signals overlap. No genre quizzes. No star ratings to fill in. Just the
          next film worth your evening.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.3, ease: EASE_SIGNATURE }}
          className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Button size="lg" iconRight={<ArrowRight className="size-4" />} onClick={() => navigate(ROUTES.dashboard)}>
            Start Discovering
          </Button>
          <Button
            size="lg"
            variant="secondary"
            iconLeft={<Play className="size-4" />}
            onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}
          >
            See how it works
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
