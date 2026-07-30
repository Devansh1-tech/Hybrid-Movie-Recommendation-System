import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/utils/cn";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  label?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { iconLeft, iconRight, label, hint, className, id, ...rest },
  ref,
) {
  const inputId = id ?? rest.name;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-xs font-medium text-text-muted">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {iconLeft && (
          <span className="pointer-events-none absolute left-3.5 flex items-center text-text-faint">
            {iconLeft}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "h-12 w-full rounded-xl border border-border bg-surface px-4 text-sm text-text placeholder:text-text-faint",
            "transition-colors duration-150 focus:border-signal/50 focus:outline-none focus:ring-2 focus:ring-signal/20",
            iconLeft && "pl-11",
            iconRight && "pr-11",
            className,
          )}
          {...rest}
        />
        {iconRight && (
          <span className="absolute right-3.5 flex items-center text-text-faint">{iconRight}</span>
        )}
      </div>
      {hint && <p className="mt-1.5 text-xs text-text-faint">{hint}</p>}
    </div>
  );
});
