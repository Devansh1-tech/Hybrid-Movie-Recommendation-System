import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { GlowOrbs } from "@/components/ui/GlowOrbs";
import { PlainBadge } from "@/components/ui/Badge";
import { fadeInUp } from "@/animations/variants";
import type { AISummary } from "@/types/api";

export function AISummaryCard({ summary }: { summary: AISummary }) {
  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="relative overflow-hidden rounded-3xl border border-border-strong bg-surface p-6 sm:p-8"
    >
      <GlowOrbs className="opacity-60" />
      <div className="relative">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-signal-soft">
          <Sparkles className="size-3.5" />
          AI Taste Reading
        </div>
        <h3 className="mt-3 font-display text-2xl font-medium leading-snug text-text sm:text-3xl">
          {summary.headline}
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-text-muted sm:text-base">
          {summary.narrative}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {summary.detectedGenres.map((genre) => (
            <PlainBadge key={genre}>{genre}</PlainBadge>
          ))}
        </div>

        <div className="mt-6 max-w-sm">
          <div className="mb-1.5 flex justify-between font-mono text-[11px] text-text-faint">
            <span>Content weight {summary.contentWeight}%</span>
            <span>Collaborative weight {summary.collaborativeWeight}%</span>
          </div>
          <div className="flex h-1.5 overflow-hidden rounded-full bg-surface-press">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${summary.contentWeight}%` }}
              transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-gradient-to-r from-ember-dim to-ember"
            />
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${summary.collaborativeWeight}%` }}
              transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-gradient-to-r from-signal to-signal-dim"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
