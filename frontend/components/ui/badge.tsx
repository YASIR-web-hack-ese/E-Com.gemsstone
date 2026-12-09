import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "gold" | "outline";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider",
        variant === "gold" &&
          "border border-amber-300/85 bg-amber-50/90 text-[#B45309] backdrop-blur-md shadow-sm",
        variant === "outline" &&
          "border border-white/90 bg-white/80 text-[#0F172A] backdrop-blur-md shadow-sm",
        variant === "default" &&
          "border border-slate-200/80 bg-white/75 text-[#0F172A] backdrop-blur-md",
        className
      )}
      {...props}
    />
  );
}
