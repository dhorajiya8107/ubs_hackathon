'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Input } from './input';
import { Textarea } from './textarea';
import {
  Select as SelectRoot, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from './select';

/**
 * The product's form field, matching what framework/v2/UInput/index.jsx renders:
 *
 *   .u_input[.u_input-select|.u_input-error|…]
 *     └ .u_relative.u_w-full
 *         ├ <control>
 *         ├ <label>  Label <span class="u_asterisk-sign">*</span>
 *         └ .u_input-note   ⓘ tooltip
 *     └ .u_infoLabel
 *
 * The label must come AFTER the control — the float is driven by the
 * `control ~ label` sibling combinator, so ordering it first silently breaks it.
 *
 * There is deliberately no `placeholder` prop. The product's label doubles as
 * the placeholder (centred in the empty control, rising on focus), and drawing
 * both would overlap them. Two kinds of helper text, as the product has them:
 *   · `note`      → ⓘ icon inside the field on the right, tooltip on hover
 *   · `infoLabel` → italic line underneath
 */
function wrapper({ className, error, filled, note, extra }) {
  return cn(
    'u_input',
    extra,
    filled && 'is-filled',
    note && 'u_input-notice',
    error && 'u_input-error',
    className
  );
}

function InfoIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 11v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="8" r="1.1" fill="currentColor" />
    </svg>
  );
}

/** The bits the product hangs off every field, in its DOM order. */
function Decorations({ label, required, note }) {
  return (
    <>
      {label && (
        <label>
          {label} {required && <span className="u_asterisk-sign">*</span>}
        </label>
      )}
      {note && (
        <span className="u_input-note u_ib text-sw-lightfont hover:text-sw-blue" title={note}>
          <InfoIcon />
        </span>
      )}
    </>
  );
}

function Frame({ className, error, filled, note, infoLabel, extra, children }) {
  return (
    <div className={wrapper({ className, error, filled, note, extra })}>
      <div className="u_relative u_w-full">{children}</div>
      {error && <div className="u_error">{error}</div>}
      {infoLabel && !error && <span className="u_infoLabel u_ib">{infoLabel}</span>}
    </div>
  );
}

function EyeIcon({ off }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"
        stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.8" stroke="currentColor" strokeWidth="1.6" />
      {off && <path d="M4 20 20 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />}
    </svg>
  );
}

export function InputField({
  label, required, error, note, infoLabel, hint, value, onChange,
  type = 'text', small, password, className, ...rest
}) {
  const [reveal, setReveal] = useState(false);

  // A date input renders dd/mm/yyyy even when empty, so :placeholder-shown never
  // matches and the label has to be raised explicitly.
  const filled = type === 'date' || type === 'time' || String(value ?? '') !== '';
  const inputType = password ? (reveal ? 'text' : 'password') : type;

  return (
    <Frame
      className={className} error={error} filled={filled}
      note={note || password}
      infoLabel={infoLabel ?? hint}
      extra={cn(small && 'u_input-small', password && 'u_input-password')}
    >
      <Input type={inputType} value={value ?? ''} onChange={(e) => onChange?.(e.target.value)} {...rest} />
      {label && (
        <label>
          {label} {required && <span className="u_asterisk-sign">*</span>}
        </label>
      )}
      {/* the product puts the reveal toggle in the same right-hand slot the
          ⓘ note icon uses, so they are mutually exclusive by design */}
      {password ? (
        <button
          type="button"
          onClick={() => setReveal((r) => !r)}
          aria-label={reveal ? 'Hide password' : 'Show password'}
          className="u_input-note u_ib text-sw-lightfont hover:text-sw-blue"
        >
          <EyeIcon off={!reveal} />
        </button>
      ) : (
        note && (
          <span className="u_input-note u_ib text-sw-lightfont hover:text-sw-blue" title={note}>
            <InfoIcon />
          </span>
        )
      )}
    </Frame>
  );
}

export function TextareaField({
  label, required, error, note, infoLabel, hint, value, onChange, rows = 3, className, ...rest
}) {
  return (
    <Frame
      className={className} error={error} note={note}
      filled={String(value ?? '') !== ''}
      infoLabel={infoLabel ?? hint} extra="u_input-textarea"
    >
      <Textarea rows={rows} value={value ?? ''} onChange={(e) => onChange?.(e.target.value)} {...rest} />
      <Decorations label={label} required={required} note={note} />
    </Frame>
  );
}

export function SelectField({
  label, required, error, note, infoLabel, hint, value, onChange,
  options = [], className, disabled, small, ...rest
}) {
  const items = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));

  return (
    <Frame
      className={className} error={error} note={note}
      filled={String(value ?? '') !== ''}
      infoLabel={infoLabel ?? hint}
      extra={cn('u_input-select u_input-radix', small && 'u_input-small')}
    >
      <SelectRoot value={value || undefined} onValueChange={onChange} disabled={disabled} {...rest}>
        <SelectTrigger small={small}>
          {/* the space keeps the trigger's height while the label is acting as
              the placeholder inside it */}
          <SelectValue placeholder=" " />
        </SelectTrigger>
        <SelectContent>
          {items.map((o) => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </SelectRoot>
      <Decorations label={label} required={required} note={note} />
    </Frame>
  );
}
