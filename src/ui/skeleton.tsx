import type { HTMLAttributes } from 'react';
import { cn } from '@/ui/utils';

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-[var(--color-surface-tertiary)]', className)}
      {...props}
    />
  );
}
