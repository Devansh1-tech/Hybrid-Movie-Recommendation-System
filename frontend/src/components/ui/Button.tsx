import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@/utils/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonOwnProps {
  variant?: Variant;
  size?: Size;
  isLoading?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  fullWidth?: boolean;
}

type ConflictingHandlers =
  | "color"
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration";

export type ButtonProps = ButtonOwnProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, ConflictingHandlers> &
  Pick<HTMLMotionProps<"button">, "whileTap" | "whileHover">;

const VARIANT_STYLES: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-ember to-signal text-ink font-semibold shadow-[0_8px_30px_-8px_rgba(233,162,59,0.45)] hover:brightness-110",
  secondary:
    "glass-panel text-text hover:bg-surface-hover hover:border-border-strong",
  ghost: "bg-transparent text-text-muted hover:text-text hover:bg-surface-hover",
  danger: "bg-danger/15 text-danger border border-danger/30 hover:bg-danger/25",
};

const SIZE_STYLES: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm gap-1.5 rounded-xl",
  md: "h-11 px-5 text-sm gap-2 rounded-xl",
  lg: "h-13 px-7 text-base gap-2.5 rounded-2xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    isLoading = false,
    iconLeft,
    iconRight,
    fullWidth,
    className,
    children,
    disabled,
    whileTap,
    whileHover,
    ...rest
  },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      whileTap={disabled || isLoading ? undefined : (whileTap ?? { scale: 0.97 })}
      whileHover={disabled || isLoading ? undefined : (whileHover ?? { scale: 1.015 })}
      transition={{ duration: 0.15, ease: "easeOut" }}
      disabled={disabled || isLoading}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors duration-150",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:brightness-100",
        "focus-visible:outline-offset-2",
        VARIANT_STYLES[variant],
        SIZE_STYLES[size],
        fullWidth && "w-full",
        className,
      )}
      {...rest}
    >
      {isLoading ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        iconLeft && <span className="inline-flex shrink-0 items-center">{iconLeft}</span>
      )}
      {children}
      {!isLoading && iconRight && <span className="inline-flex shrink-0 items-center">{iconRight}</span>}
    </motion.button>
  );
});
