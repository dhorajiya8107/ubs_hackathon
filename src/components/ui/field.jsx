'use client';

import { cn } from '@/lib/utils';
import { Input } from './input';
import { Textarea } from './textarea';
import {
  Select as SelectRoot, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from './select';

/**
 * The product's form field: a floating notched label, not a label stacked above
 * a box. The label sits centred inside the empty control and rises onto the
 * border once the field has focus or a value, its white background punching a
 * notch through the border.
 *
 * The <label> must come AFTER the control in the DOM — the whole effect hangs
 * off the `input ~ label` sibling combinator in globals.css, so putting the
 * label first silently breaks it.
 *
 * There is deliberately no `placeholder` prop: the product's label doubles as
 * the placeholder, and rendering both would overlap them. Helper text goes to
 * `hint`, styled as the product's .u_infoLabel underneath.
 */
function wrapper({ className, error, filled, extra }) {
  return cn('u_input', extra, filled && 'is-filled', error && 'u_input-error', className);
}

function Decorations({ label, required, error, hint }) {
  return (
    <>
      <label>
        {label}
        {required && <span> *</span>}
      </label>
      {error && <div className="u_error">{error}</div>}
      {hint && !error && <div className="u_infoLabel">{hint}</div>}
    </>
  );
}

export function InputField({
  label, required, error, hint, value, onChange,
  type = 'text', small, className, ...rest
}) {
  // A date input renders dd/mm/yyyy even when empty, so :placeholder-shown never
  // matches and the label has to be raised explicitly.
  const filled = type === 'date' || type === 'time' || String(value ?? '') !== '';

  return (
    <div className={wrapper({ className, error, filled, extra: small && 'u_input-small' })}>
      <Input type={type} value={value ?? ''} onChange={(e) => onChange?.(e.target.value)} {...rest} />
      <Decorations label={label} required={required} error={error} hint={hint} />
    </div>
  );
}

export function TextareaField({
  label, required, error, hint, value, onChange, rows = 3, className, ...rest
}) {
  return (
    <div
      className={wrapper({
        className, error,
        filled: String(value ?? '') !== '',
        extra: 'u_input-textarea',
      })}
    >
      <Textarea rows={rows} value={value ?? ''} onChange={(e) => onChange?.(e.target.value)} {...rest} />
      <Decorations label={label} required={required} error={error} hint={hint} />
    </div>
  );
}

export function SelectField({
  label, required, error, hint, value, onChange,
  options = [], className, disabled, ...rest
}) {
  const filled = String(value ?? '') !== '';
  const items = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));

  return (
    <div className={wrapper({ className, error, filled, extra: 'u_input-radix' })}>
      <SelectRoot value={value || undefined} onValueChange={onChange} disabled={disabled} {...rest}>
        <SelectTrigger>
          {/* the empty string keeps the trigger's height while the label is
              acting as the placeholder inside it */}
          <SelectValue placeholder=" " />
        </SelectTrigger>
        <SelectContent>
          {items.map((o) => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </SelectRoot>
      <Decorations label={label} required={required} error={error} hint={hint} />
    </div>
  );
}
