import { cn } from '@/lib/utils';

/**
 * .u_alert-message — padding 10px 15px, radius 3px, 5% tinted background, and
 * the TEXT takes the status colour. That last part is what makes it read as
 * product rather than as a generic banner.
 */
const tones = {
  info: 'bg-[rgba(0,122,255,.05)] border-[rgba(0,122,255,.2)] text-sw-blue',
  warn: 'bg-[rgba(255,167,0,.05)] border-[rgba(255,167,0,.2)] text-sw-orange',
  ok: 'bg-[rgba(96,177,88,.05)] border-[rgba(96,177,88,.2)] text-sw-green',
  error: 'bg-[rgba(255,105,97,.05)] border-[rgba(255,105,97,.2)] text-sw-red',
};

export function Alert({ tone = 'info', className, ...props }) {
  return (
    <div
      className={cn(
        'flex gap-2.5 items-start rounded-[3px] border px-[15px] py-2.5 text-[14px] leading-[16px] font-semibold',
        tones[tone],
        className
      )}
      {...props}
    />
  );
}
