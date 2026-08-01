'use client';

import { cn } from '@/lib/utils';

/**
 * Bare input. Field metrics (padding, radius, border, focus colour) come from
 * the `.u_input` rules in globals.css, ported verbatim from
 * framework/v2/UInput/_u_input.scss — re-deriving them in Tailwind would mean
 * maintaining a second copy of numbers the product already owns.
 *
 * `placeholder=" "` is load-bearing: the floating label is driven by
 * `:not(:placeholder-shown)`, which never matches without one.
 */
export function Input({ className, type = 'text', ...props }) {
  return <input type={type} placeholder=" " className={cn(className)} {...props} />;
}
