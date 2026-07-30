import type * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 font-mono text-xs font-medium px-3 py-1 rounded-brand-full",
  {
    variants: {
      variant: {
        neutral: "bg-brand-slate-100 text-brand-slate-700",
        success: "bg-brand-success-100 text-brand-success-700",
        warning: "bg-brand-warning-100 text-brand-warning-700",
        error: "bg-brand-error-100 text-brand-error-700",
        info: "bg-brand-info-100 text-brand-info-700",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}

export { Badge, badgeVariants };
