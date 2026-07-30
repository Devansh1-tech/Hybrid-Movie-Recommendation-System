import { cn } from "@/utils/cn";

/** Ambient drifting gradient orbs — ember + signal — used behind hero/section content. */
export function GlowOrbs({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden="true">
      <div className="absolute left-[8%] top-[10%] size-[28rem] rounded-full bg-ember/20 blur-[120px] animate-drift" />
      <div className="absolute right-[5%] top-[35%] size-[24rem] rounded-full bg-signal/20 blur-[120px] animate-drift-slow" />
      <div className="absolute bottom-[-10%] left-[35%] size-[22rem] rounded-full bg-ember/10 blur-[110px] animate-drift-slow" />
    </div>
  );
}
