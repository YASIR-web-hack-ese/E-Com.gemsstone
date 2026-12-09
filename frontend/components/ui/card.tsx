import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/80 bg-white/65 backdrop-blur-xl shadow-[0_8px_32px_rgba(15,23,42,0.06)]",
        className
      )}
      {...props}
    />
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "flex h-11 w-full rounded-xl border border-white/85 bg-white/65 px-4 py-2 text-sm text-[#0F172A] shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)] backdrop-blur-md transition-all duration-200 placeholder:text-[#475569]/65 focus:border-[#D97706]/60 focus:bg-white/90 focus:outline-none focus:ring-2 focus:ring-[#FDE68A]/80",
        className
      )}
      {...props}
    />
  );
}

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-2xl border border-white/75 bg-white/55 backdrop-blur-md shadow-[0_8px_32px_rgba(15,23,42,0.04)]",
        className
      )}
      {...props}
    />
  );
}
