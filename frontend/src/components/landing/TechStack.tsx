import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { staggerContainerFast, fadeInUp } from "@/animations/variants";

const STACK = [
  { name: "React 19", role: "UI runtime" },
  { name: "TypeScript", role: "Type safety" },
  { name: "Vite", role: "Build & dev server" },
  { name: "Tailwind CSS", role: "Design system" },
  { name: "Framer Motion", role: "Motion layer" },
  { name: "React Router", role: "Navigation" },
  { name: "Axios", role: "API client" },
  { name: "FastAPI", role: "Recommendation backend" },
];

export function TechStack() {
  return (
    <section id="stack" className="relative py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Built with"
          title="A typed, tested foundation"
          description="No black-box glue. Every layer of Meridian is a well-known tool doing the one job it's best at."
          align="center"
        />

        <motion.div
          variants={staggerContainerFast}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {STACK.map((item) => (
            <motion.div
              key={item.name}
              variants={fadeInUp}
              className="rounded-2xl border border-border bg-surface px-4 py-5 text-center transition-colors hover:border-border-strong"
            >
              <div className="text-sm font-semibold text-text">{item.name}</div>
              <div className="mt-1 text-xs text-text-faint">{item.role}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
