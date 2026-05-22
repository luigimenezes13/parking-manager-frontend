import { type HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/ui/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium tracking-tight',
  {
    variants: {
      variant: {
        default: 'bg-[var(--color-primary)] text-white',
        secondary:
          'bg-[var(--color-secondary)] text-[var(--color-secondary-foreground)]',
        outline:
          'border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)]',
        success:
          'bg-[var(--color-status-available-soft)] text-[var(--color-status-available)]',
        warning:
          'bg-[var(--color-status-maintenance-soft)] text-[var(--color-status-maintenance)]',
        destructive:
          'bg-[var(--color-status-occupied-soft)] text-[var(--color-status-occupied)]',
        muted:
          'bg-[var(--color-status-offline-soft)] text-[var(--color-status-offline)]',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
