import { motion } from "framer-motion";
import { Fingerprint, GitMerge, Layers, MessageSquareText, Search, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cardEntrance, staggerContainer } from "@/animations/variants";

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
  accent: "ember" | "signal";
}

const FEATURES: Feature[] = [
  {
    icon: GitMerge,
    title: "Hybrid scoring, not a single model",
    description:
      "Every recommendation carries two scores — content and collaborative — blended into one hybrid number you can actually inspect.",
    accent: "ember",
  },
  {
    icon: Users,
    title: "Cold-start, solved",
    description:
      "New here? Pick a few favorites and Meridian builds a working taste profile in seconds — no history required.",
    accent: "signal",
  },
  {
    icon: MessageSquareText,
    title: "Explanations, in plain language",
    description:
      "Every card tells you why it was picked — shared tone, shared crew, or shared audience — never a black box.",
    accent: "ember",
  },
  {
    icon: Search,
    title: "Search built for browsing",
    description:
      "Live suggestions, recent searches, and popular picks so finding a starting point never feels like homework.",
    accent: "signal",
  },
  {
    icon: Layers,
    title: "Similar, one click away",
    description:
      "Found something close but not quite right? Open its similar-titles panel without losing your place.",
    accent: "ember",
  },
  {
    icon: Fingerprint,
    title: "A taste profile that's yours",
    description:
      "Confidence scores and genre breakdowns make the model's read on you visible — and easy to correct.",
    accent: "signal",
  },
];

export function Features() {
  return (
    <section id="features" className="relative border-t border-border-soft bg-ink-soft py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Capabilities"
          title="Recommendation, taken apart and rebuilt"
          description="Most engines hide the mechanism. Meridian surfaces it — so every suggestion comes with a reason you can trust or challenge."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {FEATURES.map((feature) => (
            <motion.div
              key={feature.title}
              variants={cardEntrance}
              className="group rounded-2xl border border-border bg-surface p-7 transition-colors hover:border-border-strong hover:bg-surface-raised"
            >
              <div
                className={
                  feature.accent === "ember"
                    ? "flex size-11 items-center justify-center rounded-xl bg-ember/15 text-ember-soft"
                    : "flex size-11 items-center justify-center rounded-xl bg-signal/15 text-signal-soft"
                }
              >
                <feature.icon className="size-5" />
              </div>
              <h3 className="mt-5 font-display text-lg font-medium text-text">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
