'use client';

import * as SelectPrimitive from '@radix-ui/react-select';
import { cn } from '@/lib/utils';

/**
 * shadcn/Radix Select, themed to the product's own select control
 * (framework/v2/UInput/_form_select.scss): 5px radius, #d6d9e5 border,
 * blue on focus, options highlighted at 10% blue rather than grey.
 *
 * Radix renders a button, not a <select>, so `:placeholder-shown` cannot drive
 * the floating label — the Field wrapper raises it via `is-filled` instead.
 */
export const Select = SelectPrimitive.Root;
export const SelectValue = SelectPrimitive.Value;
export const SelectGroup = SelectPrimitive.Group;

export function SelectTrigger({ className, children, small, ...props }) {
  return (
    <SelectPrimitive.Trigger
      className={cn(
        'flex w-full items-center justify-between gap-2 rounded-[5px] border border-sw-darkborder bg-white',
        'px-[18px] text-left font-medium text-[14px] leading-4 text-sw-title outline-none transition-colors',
        small ? 'py-[11px] max-[1366px]:py-[10px]' : 'py-4 max-[1366px]:py-[14px]',
        'hover:border-sw-title focus:border-sw-blue data-[state=open]:border-sw-blue',
        'disabled:opacity-45 disabled:cursor-not-allowed',
        'max-[1366px]:text-[12px] max-[1366px]:leading-[14px]',
        '[&>span]:truncate',
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden className="shrink-0">
          <path d="M1 1l4 4 4-4" fill="none" stroke="#73788b" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

export function SelectContent({ className, children, position = 'popper', ...props }) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position={position}
        className={cn(
          'relative z-50 max-h-72 min-w-[8rem] overflow-hidden rounded-[5px] border border-sw-border bg-white',
          'shadow-[0_4px_16px_rgba(30,37,56,0.12)]',
          position === 'popper' && 'w-[var(--radix-select-trigger-width)]',
          className
        )}
        {...props}
      >
        <SelectPrimitive.Viewport className="p-0">{children}</SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

export function SelectItem({ className, children, ...props }) {
  return (
    <SelectPrimitive.Item
      className={cn(
        'relative flex cursor-pointer select-none items-center px-[18px] py-2.5 outline-none',
        'font-medium text-[14px] leading-4 text-sw-title',
        'data-[highlighted]:bg-[rgba(0,122,255,0.1)] data-[state=checked]:font-semibold data-[state=checked]:text-sw-blue',
        'data-[disabled]:pointer-events-none data-[disabled]:opacity-45',
        'max-[1366px]:text-[12px]',
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}
