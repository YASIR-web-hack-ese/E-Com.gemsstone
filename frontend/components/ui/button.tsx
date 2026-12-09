import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]/50 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        gold: "bg-gradient-to-r from-[#D97706] via-[#B45309] to-[#92400E] text-white font-semibold shadow-[0_8px_22px_rgba(180,83,9,0.22)] hover:brightness-105 hover:shadow-[0_12px_28px_rgba(180,83,9,0.28)]",
        outline:
          "border border-white/85 bg-white/70 text-[#0F172A] backdrop-blur-xl shadow-[0_4px_16px_rgba(15,23,42,0.05)] hover:border-[#D97706]/45 hover:bg-white/90 hover:text-[#B45309]",
        ghost: "text-[#475569] hover:text-[#0F172A] hover:bg-white/60",
      },
      size: {
        default: "h-11 px-6 py-2",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "gold",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = "Button";
