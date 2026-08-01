import { cn } from '@/lib/utils';

/** .u_tag — padding 4px 8px, radius 5px, text 600 12/14. */
const tones = {
  done: 'text-sw-green bg-[rgba(96,177,88,.08)] border-[rgba(96,177,88,.2)]',
  success: 'text-sw-green bg-[rgba(96,177,88,.08)] border-[rgba(96,177,88,.2)]',
  warn: 'text-sw-orange bg-[rgba(255,167,0,.08)] border-[rgba(255,167,0,.2)]',
  partial: 'text-sw-orange bg-[rgba(255,167,0,.08)] border-[rgba(255,167,0,.2)]',
  error: 'text-sw-red bg-[rgba(255,105,97,.08)] border-[rgba(255,105,97,.2)]',
  info: 'text-sw-blue bg-[rgba(0,122,255,.06)] border-[rgba(0,122,255,.2)]',
  none: 'text-sw-font bg-[rgba(115,120,139,.06)] border-[rgba(115,120,139,.18)]',
};

export function Tag({ tone = 'none', className, ...props }) {
  return (
    <span
      className={cn(
        'inline-block rounded-[5px] border px-2 py-1 text-[12px] leading-[14px] font-semibold',
        tones[tone],
        className
      )}
      {...props}
    />
  );
}
