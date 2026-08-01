'use client';

import * as SwitchPrimitive from '@radix-ui/react-switch';
import { cn } from '@/lib/utils';

/**
 * Radix Switch wearing framework/v2/UToggleSwitch/toggleswitch.scss:
 * a 30x18 pill with a 12px knob, grey until checked, then blue at 15% fill.
 */
export function Switch({ className, ...props }) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        'relative inline-flex h-[18px] w-[30px] shrink-0 cursor-pointer items-center rounded-full border transition-colors outline-none',
        'border-sw-font bg-[rgba(115,120,139,0.15)]',
        'data-[state=checked]:border-sw-blue data-[state=checked]:bg-[rgba(0,122,255,0.15)]',
        'focus-visible:ring-2 focus-visible:ring-sw-blue/40 disabled:opacity-45 disabled:cursor-not-allowed',
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'pointer-events-none block h-3 w-3 rounded-full bg-sw-font transition-transform',
          'translate-x-[2px] data-[state=checked]:translate-x-[14px] data-[state=checked]:bg-sw-blue'
        )}
      />
    </SwitchPrimitive.Root>
  );
}
