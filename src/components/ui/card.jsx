import { cn } from '@/lib/utils';

/** Panels use the product's 5px radius and #e8eaf2 border. */
export function Card({ className, ...props }) {
  return <div className={cn('bg-white border border-sw-border rounded-[5px]', className)} {...props} />;
}
