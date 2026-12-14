import type * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 font-(family-name:--font-label) text-sm font-semibold leading-[1.2] uppercase tracking-brand-caps px-3 py-1 rounded-brand-full",
  {
    variants: {
      variant: {
        neutral:
          "bg-[light-dark(var(--oat-200),var(--oat-800))] text-[light-dark(var(--oat-800),var(--oat-200))]",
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
