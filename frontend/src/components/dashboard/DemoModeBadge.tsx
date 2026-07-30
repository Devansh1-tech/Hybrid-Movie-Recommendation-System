import { motion } from "framer-motion";
import { SatelliteDish } from "lucide-react";

export function DemoModeBadge() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="inline-flex items-center gap-2 rounded-full border border-ember/30 bg-ember/10 px-3.5 py-1.5 font-mono text-xs text-ember-soft"
    >
      <SatelliteDish className="size-3.5" />
      Demo data — live API unreachable, showing simulated results
    </motion.div>
  );
}
