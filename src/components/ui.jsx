'use client';

/**
 * Primitives transcribed from the real framework components, not approximated:
 *   framework/v2/UButton/button.scss
 *   framework/v2/UTags/tags.scss
 *   framework/v2/UAlertMessage/alert-message.scss
 */

/**
 * .u_btn — radius 3px, bold.
 *
 * The product also sets text-transform:capitalize, which works because its labels
 * are single words (Save / Cancel / Import). Applied to sentence-case labels it
 * produces "Keep First, Drop The Rest", so it is deliberately omitted here.
 *   .small        → 12px bold, padding 12px
 *   .u_btn__filter→ 30px tall, padding 0 14px (lines up with filter-row controls)
 *   .blue         → border + bg #007aff, white text
 *   .white        → border + text #7b849e (dark gray), white bg
 */
export function Button({ variant = 'blue', size = 'filter', className = '', children, ...rest }) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-[3px] font-bold ' +
    'transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap border';

  const sizes = {
    filter: 'h-[30px] px-3.5 text-[12px] leading-[14px]',   // .u_btn__filter + .small
    small: 'px-3 py-3 text-[12px] leading-[14px]',           // .small
    large: 'px-[25px] py-[15px] text-[16px] leading-[18px]', // base .u_btn
  };

  const variants = {
    blue: 'border-sw-blue bg-sw-blue text-white hover:bg-sw-darkblue hover:border-sw-darkblue',
    white: 'border-[#7b849e] bg-white text-[#7b849e] hover:border-sw-blue hover:text-sw-blue',
    gray: 'border-[#e4e4e4] bg-[#e4e4e4] text-sw-font hover:brightness-95',
    red: 'border-sw-red bg-sw-red text-white hover:brightness-95',
    link: 'border-transparent bg-transparent text-sw-blue hover:underline px-1',
  };

  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

/** .u_tag — padding 4px 8px, radius 5px, text 600 12/14. */
export function Tag({ tone = 'none', children }) {
  const tones = {
    done: 'text-sw-green bg-[rgba(96,177,88,.08)] border-[rgba(96,177,88,.2)]',
    success: 'text-sw-green bg-[rgba(96,177,88,.08)] border-[rgba(96,177,88,.2)]',
    warn: 'text-sw-orange bg-[rgba(255,167,0,.08)] border-[rgba(255,167,0,.2)]',
    partial: 'text-sw-orange bg-[rgba(255,167,0,.08)] border-[rgba(255,167,0,.2)]',
    error: 'text-sw-red bg-[rgba(255,105,97,.08)] border-[rgba(255,105,97,.2)]',
    info: 'text-sw-blue bg-[rgba(0,122,255,.06)] border-[rgba(0,122,255,.2)]',
    none: 'text-sw-font bg-[rgba(115,120,139,.06)] border-[rgba(115,120,139,.18)]',
  };
  return (
    <span
      className={`inline-block rounded-[5px] border px-2 py-1 text-[12px] leading-[14px] font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

/** Panels use the product's 5px radius and #e8eaf2 border. */
export function Card({ className = '', children }) {
  return (
    <div className={`bg-white border border-sw-border rounded-[5px] ${className}`}>{children}</div>
  );
}

/**
 * .u_alert-message — padding 10px 15px, radius 3px, 5% tinted background,
 * and the TEXT takes the status colour (this is what makes it read as product).
 */
export function Alert({ tone = 'info', children }) {
  const tones = {
    info: 'bg-[rgba(0,122,255,.05)] border-[rgba(0,122,255,.2)] text-sw-blue',
    warn: 'bg-[rgba(255,167,0,.05)] border-[rgba(255,167,0,.2)] text-sw-orange',
    ok: 'bg-[rgba(96,177,88,.05)] border-[rgba(96,177,88,.2)] text-sw-green',
    error: 'bg-[rgba(255,105,97,.05)] border-[rgba(255,105,97,.2)] text-sw-red',
  };
  return (
    <div
      className={`flex gap-2.5 items-start rounded-[3px] border px-[15px] py-2.5 text-[14px] leading-[16px] font-semibold ${tones[tone]}`}
    >
      {children}
    </div>
  );
}

export function Spinner({ className = '' }) {
  return (
    <span
      className={`sw-spin inline-block w-4 h-4 rounded-full border-2 border-sw-border border-t-sw-blue ${className}`}
    />
  );
}

/** Count tile — mirrors the dashboard card density. */
export function Stat({ value, label, tone = 'title' }) {
  const tones = {
    title: 'text-sw-title',
    blue: 'text-sw-blue',
    red: 'text-sw-red',
    green: 'text-sw-green',
  };
  return (
    <Card className="px-5 py-4">
      <div className={`text-[26px] leading-[30px] font-bold ${tones[tone]}`}>{value}</div>
      <div className="text-[12px] leading-[14px] font-semibold text-sw-font mt-1">
        {label}
      </div>
    </Card>
  );
}

export function Confidence({ value, band }) {
  const tone =
    band === 'auto' ? 'text-sw-green' : band === 'review' ? 'text-sw-orange' : 'text-sw-red';
  return <span className={`text-[12px] font-bold ${tone}`}>{Math.round(value * 100)}%</span>;
}
