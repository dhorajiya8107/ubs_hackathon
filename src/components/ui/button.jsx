'use client';

import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/**
 * shadcn Button, themed to framework/v2/UButton/button.scss rather than to
 * shadcn's default palette: 3px radius, bold label, #007aff fill.
 *
 * The product also sets text-transform:capitalize, which works because its
 * labels are single words (Save / Cancel / Import). On sentence-case labels it
 * produces "Keep First, Drop The Rest", so it is deliberately left off.
 */
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[3px] border font-bold ' +
    'transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sw-blue/40 ' +
    'disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        blue: 'border-sw-blue bg-sw-blue text-white hover:bg-sw-darkblue hover:border-sw-darkblue',
        white: 'border-[#7b849e] bg-white text-[#7b849e] hover:border-sw-blue hover:text-sw-blue',
        gray: 'border-[#e4e4e4] bg-[#e4e4e4] text-sw-font hover:brightness-95',
        red: 'border-sw-red bg-sw-red text-white hover:brightness-95',
        link: 'border-transparent bg-transparent text-sw-blue hover:underline px-1',
      },
      size: {
        filter: 'h-[30px] px-3.5 text-[12px] leading-[14px]',
        small: 'px-3 py-3 text-[12px] leading-[14px]',
        large: 'px-[25px] py-[15px] text-[16px] leading-[18px]',
        icon: 'h-[30px] w-[30px]',
      },
    },
    defaultVariants: { variant: 'blue', size: 'filter' },
  }
);

export function Button({ className, variant, size, asChild = false, ...props }) {
  const Comp = asChild ? Slot : 'button';
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { buttonVariants };
