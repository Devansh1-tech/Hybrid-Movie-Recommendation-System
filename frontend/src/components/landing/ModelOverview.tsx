import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { fadeInUp, staggerContainer } from "@/animations/variants";

const STATS = [
  { label: "Avg. model confidence", value: "87%" },
  { label: "Catalog coverage", value: "94%" },
  { label: "Median response time", value: "310ms" },
  { label: "Cold-start titles needed", value: "3" },
];

function ArchitectureDiagram() {
  const nodeClass =
    "glass-panel flex flex-col items-center justify-center rounded-2xl px-4 py-4 text-center";
  return (
    <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
      <div className="flex flex-col gap-3">
        <div className={nodeClass}>
          <span className="font-mono text-[10px] uppercase tracking-wider text-text-faint">Input</span>
          <span className="mt-1 text-sm font-medium text-text">Rating history</span>
        </div>
        <div className={nodeClass}>
          <span className="font-mono text-[10px] uppercase tracking-wider text-text-faint">Input</span>
          <span className="mt-1 text-sm font-medium text-text">Selected favorites</span>
        </div>
      </div>

      <Arrow />

      <div className="flex flex-col gap-3">
        <div className={`${nodeClass} border-ember/30 bg-ember/10`}>
          <span className="font-mono text-[10px] uppercase tracking-wider text-ember-soft">Model</span>
          <span className="mt-1 text-sm font-medium text-text">Content-based filter</span>
        </div>
        <div className={`${nodeClass} border-signal/30 bg-signal/10`}>
          <span className="font-mono text-[10px] uppercase tracking-wider text-signal-soft">Model</span>
          <span className="mt-1 text-sm font-medium text-text">Collaborative filter</span>
        </div>
      </div>

      <Arrow />

      <div className={`${nodeClass} h-full justify-center bg-gradient-to-br from-ember/10 to-signal/10`}>
        <span className="font-mono text-[10px] uppercase tracking-wider text-text-faint">Output</span>
        <span className="mt-1 font-display text-base font-medium text-text">Ranked hybrid list</span>
      </div>
    </div>
  );
}

function Arrow() {
  return (
    <div className="hidden h-full items-center justify-center sm:flex">
      <motion.div
        initial={{ opacity: 0, x: -6 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="h-px w-8 bg-gradient-to-r from-transparent via-border-strong to-border-strong"
      />
    </div>
  );
}

export function ModelOverview() {
  return (
    <section id="model" className="relative border-t border-border-soft bg-ink-soft py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Under the hood"
          title="Two models, one ranked answer"
          description="Content-based filtering understands the film. Collaborative filtering understands the audience. Meridian's hybrid layer decides, per request, how much to trust each one."
        />

        <div className="mt-14 rounded-3xl border border-border bg-surface p-6 sm:p-10">
          <ArchitectureDiagram />
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4"
        >
          {STATS.map((stat) => (
            <motion.div
              key={stat.label}
              variants={fadeInUp}
              className="rounded-2xl border border-border bg-surface px-5 py-6 text-center"
            >
              <div className="font-mono text-2xl font-semibold text-text sm:text-3xl">{stat.value}</div>
              <div className="mt-1.5 text-xs text-text-muted">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
