import { motion } from "framer-motion";
import { X } from "lucide-react";
import { chipPop } from "@/animations/variants";

interface ChipProps {
  label: string;
  onRemove: () => void;
}

export function Chip({ label, onRemove }: ChipProps) {
  return (
    <motion.span
      layout
      variants={chipPop}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-surface-raised py-1.5 pl-3.5 pr-2 text-sm text-text"
    >
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="flex size-5 items-center justify-center rounded-full text-text-faint transition-colors hover:bg-danger/20 hover:text-danger"
      >
        <X className="size-3.5" />
      </button>
    </motion.span>
  );
}
