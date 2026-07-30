import { motion } from "framer-motion";
import { AlertTriangle, Compass, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { fadeInUp } from "@/animations/variants";
import { cn } from "@/utils/cn";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon = Compass,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-surface/50 px-8 py-16 text-center",
        className,
      )}
    >
      <div className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-ember/15 to-signal/15 text-ember-soft">
        <Icon className="size-6" aria-hidden="true" />
      </div>
      <h3 className="mt-5 font-display text-xl font-medium text-text">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-text-muted">{description}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="md" className="mt-6" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
}

interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Something interrupted the signal",
  description,
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-danger/25 bg-danger-soft/40 px-8 py-14 text-center",
        className,
      )}
      role="alert"
    >
      <div className="flex size-14 items-center justify-center rounded-2xl bg-danger/15 text-danger">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </div>
      <h3 className="mt-5 font-display text-xl font-medium text-text">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-text-muted">{description}</p>
      {onRetry && (
        <Button variant="secondary" size="md" className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      )}
    </motion.div>
  );
}
