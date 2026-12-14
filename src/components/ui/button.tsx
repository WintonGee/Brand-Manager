import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-sans text-sm font-semibold leading-none tracking-brand-normal px-6 py-3 min-h-(--target-min-comfortable) rounded-brand-full border border-transparent cursor-pointer no-underline transition-[background-color,border-color,color,scale] duration-(--duration-fast) ease-(--ease-standard) active:scale-(--press-scale) motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-brand-primary text-brand-primary-text hover:bg-brand-primary-hover",
        secondary:
          "bg-transparent text-brand-primary border-brand-primary hover:bg-brand-primary/8",
        ghost: "bg-transparent text-brand-primary hover:bg-brand-primary/12",
      },
    },
    defaultVariants: {
      variant: "primary",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
