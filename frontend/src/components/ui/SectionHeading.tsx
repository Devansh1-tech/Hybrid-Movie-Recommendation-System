import { motion } from "framer-motion";
import { fadeInUp } from "@/animations/variants";
import { cn } from "@/utils/cn";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: SectionHeadingProps) {
  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}
    >
      <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal-soft">{eyebrow}</span>
      <h2 className="mt-3 font-display text-3xl font-medium leading-tight text-text sm:text-4xl">
        {title}
      </h2>
      {description && <p className="mt-4 text-base leading-relaxed text-text-muted">{description}</p>}
    </motion.div>
  );
}
