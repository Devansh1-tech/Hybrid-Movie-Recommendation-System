import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { fadeInUp, staggerContainer } from "@/animations/variants";

const STEPS = [
  {
    number: "01",
    title: "Capture the signal",
    description:
      "Existing users bring a history of ratings and watches. New users hand-pick a handful of favorites instead — either way, Meridian has something to read.",
  },
  {
    number: "02",
    title: "Run the hybrid model",
    description:
      "Content-based filtering reads tone, genre, and crew overlap. Collaborative filtering reads what similar viewers loved. The two are blended, not averaged.",
  },
  {
    number: "03",
    title: "Deliver, with reasoning",
    description:
      "Every result ships with its hybrid score, its two component scores, a confidence level, and one sentence explaining the pick.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Pipeline"
          title="Three steps, in this exact order"
          description="This is a real sequence — each stage depends on the one before it. Nothing here happens in parallel."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-6"
        >
          {STEPS.map((step, i) => (
            <motion.div key={step.number} variants={fadeInUp} className="relative">
              {i < STEPS.length - 1 && (
                <div className="absolute right-[-1.5rem] top-8 hidden h-px w-12 bg-gradient-to-r from-border-strong to-transparent lg:block" />
              )}
              <span className="font-mono text-sm text-text-faint">{step.number}</span>
              <h3 className="mt-3 font-display text-2xl font-medium text-text">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-text-muted">{step.description}</p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-16 rounded-3xl border border-border bg-surface p-8"
        >
          <p className="font-mono text-xs uppercase tracking-wider text-text-faint">
            Live example — a single hybrid score, decomposed
          </p>
          <div className="mt-5 max-w-md">
            <ScoreBar contentScore={64} collaborativeScore={81} delay={0.2} />
          </div>
          <p className="mt-4 max-w-lg text-sm text-text-muted">
            This title scored higher on audience overlap than on tone-matching — a sign it's a
            step outside your usual genres, but one your closest taste-neighbors rate highly.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
