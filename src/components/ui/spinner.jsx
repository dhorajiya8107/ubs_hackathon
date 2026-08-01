import { cn } from '@/lib/utils';

export function Spinner({ className }) {
  return (
    <span
      className={cn(
        'sw-spin inline-block w-4 h-4 rounded-full border-2 border-sw-border border-t-sw-blue',
        className
      )}
    />
  );
}
