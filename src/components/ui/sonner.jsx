'use client';

import { Toaster as Sonner, toast } from 'sonner';

/**
 * Toasts, per the platform rule: success/error auto-dismiss in 3-5s and no more
 * than a few at once. Styled to the product's tag palette rather than sonner's
 * default dark pill.
 */
export function Toaster(props) {
  return (
    <Sonner
      position="bottom-right"
      duration={3500}
      visibleToasts={3}
      toastOptions={{
        classNames: {
          toast:
            'rounded-[5px] border bg-white text-sw-title shadow-[0_4px_16px_rgba(30,37,56,0.12)] ' +
            'font-semibold text-[13px] leading-4 px-4 py-3',
          success: 'border-[rgba(96,177,88,.35)] text-sw-green',
          error: 'border-[rgba(255,105,97,.35)] text-sw-red',
          warning: 'border-[rgba(255,167,0,.35)] text-sw-orange',
          info: 'border-[rgba(0,122,255,.3)] text-sw-blue',
          description: 'text-sw-font font-medium',
        },
      }}
      {...props}
    />
  );
}

export { toast };
