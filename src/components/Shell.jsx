'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Tag } from './ui';

/**
 * App shell mirroring the product's import screen:
 *   .u_settings-layout > .u_settings-left-sidebar (270px) + .u_settings-content
 * with a 61px .u_content-header inside the content pane.
 */

const STEPS = [
  { n: 1, label: 'Select data' },
  { n: 2, label: 'Source file' },
  { n: 3, label: 'Review mapping' },
  { n: 4, label: 'Validate' },
  { n: 5, label: 'Import' },
];

export function TopBar({ mode }) {
  return (
    <header className="bg-white border-b border-sw-border flex-shrink-0">
      <div className="px-5 h-[61px] flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white font-black text-lg"
            style={{ background: 'linear-gradient(135deg,#007aff,#9a5bff)' }}
          >
            S
          </div>
          <div>
            <div className="font-extrabold text-sw-title text-[15px] leading-tight">Superworks</div>
            <div className="text-[10px] font-bold text-sw-blue leading-tight">
              Data Migration &amp; Mapper
            </div>
          </div>
        </div>

        <div className="flex-1" />

        <Tag tone={mode?.mode === 'firestore' ? 'done' : 'warn'}>
          {mode?.mode === 'firestore' ? `Firestore · ${mode.project}` : 'Local storage'}
        </Tag>
      </div>
    </header>
  );
}

export function SideNav({ step = 1, onGoStep, hasFile }) {
  const pathname = usePathname();
  // The import wizard is one route that holds its own state. On any OTHER route
  // these steps have no click handler, so rendering them as plain divs makes the
  // sidebar a dead end — you can reach Implementation plan but never get back.
  const onImportRoute = pathname === '/';

  return (
    <nav className="sw-sidebar">
      <div className="sw-nav-label">Import</div>
      {STEPS.map((s) => {
        const done = onImportRoute && step > s.n;
        const current = onImportRoute && step === s.n;
        // Off-route only step 1 is meaningful — the later steps need a loaded file.
        const reachable = onImportRoute ? s.n <= 2 || (hasFile && s.n <= step) : s.n === 1;

        const body = (
          <>
            <span className={'sw-nav-dot ' + (done ? 'is-done' : current ? 'is-current' : '')}>
              {done ? '✓' : s.n}
            </span>
            <span className="truncate">{s.label}</span>
          </>
        );
        const cls =
          'sw-nav-item ' + (current ? 'is-active ' : '') + (!reachable ? 'is-disabled' : '');

        if (!onImportRoute) {
          return reachable ? (
            <Link key={s.n} href="/" className="block">
              <div className={cls}>{body}</div>
            </Link>
          ) : (
            <div key={s.n} className={cls}>{body}</div>
          );
        }

        return (
          <div key={s.n} className={cls} onClick={() => reachable && onGoStep?.(s.n)}>
            {body}
          </div>
        );
      })}

      <div className="sw-nav-label">Records</div>
      <Link href="/history" className="block">
        <div className={'sw-nav-item ' + (pathname === '/history' ? 'is-active' : '')}>
          <span className="sw-nav-dot">≡</span>
          <span>Import history</span>
        </div>
      </Link>
      <Link href="/employees" className="block">
        <div className={'sw-nav-item ' + (pathname === '/employees' ? 'is-active' : '')}>
          <span className="sw-nav-dot">◱</span>
          <span>Employees</span>
        </div>
      </Link>
      <Link href="/master-data" className="block">
        <div className={'sw-nav-item ' + (pathname === '/master-data' ? 'is-active' : '')}>
          <span className="sw-nav-dot">▤</span>
          <span>Master data</span>
        </div>
      </Link>
      <Link href="/profiles" className="block">
        <div className={'sw-nav-item ' + (pathname === '/profiles' ? 'is-active' : '')}>
          <span className="sw-nav-dot">⇄</span>
          <span>Mapping profiles</span>
        </div>
      </Link>

      <div className="sw-nav-label">Onboarding</div>
      <Link href="/implementation" className="block">
        <div className={'sw-nav-item ' + (pathname === '/implementation' ? 'is-active' : '')}>
          <span className="sw-nav-dot">☰</span>
          <span>Implementation plan</span>
        </div>
      </Link>
    </nav>
  );
}

export function ContentHeader({ count, noun, sub, children }) {
  return (
    <div className="sw-content-header">
      <div className="min-w-0">
        <h5>
          {count != null && <>{count} </>}
          <span>{noun}</span>
        </h5>
        {sub && <div className="text-[12px] mt-0.5 truncate">{sub}</div>}
      </div>
      <div className="flex items-center gap-2.5 flex-wrap justify-end">{children}</div>
    </div>
  );
}

/** Scrollable body region below the content header. */
export function ContentBody({ children, padded = true }) {
  return (
    <div className={'flex-1 overflow-y-auto ' + (padded ? 'p-5' : '')}>{children}</div>
  );
}

/**
 * Filter row — the product puts search and dimension filters in one row above
 * the table, every control 30px tall so they line up with the compact
 * `.u_btn__filter` buttons.
 */
export function FilterBar({ children }) {
  return (
    <div className="flex items-center gap-2.5 flex-wrap px-5 py-3 border-b border-sw-border bg-white">
      {children}
    </div>
  );
}

export function FilterSearch({ value, onChange, placeholder = 'Search' }) {
  return (
    <div className="relative">
      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-sw-lightfont text-[13px] leading-none pointer-events-none">
        ⌕
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-[30px] w-[220px] pl-7 pr-2.5 text-[12px] font-semibold text-sw-title
                   border border-sw-darkborder rounded-[3px] bg-white
                   placeholder:font-normal placeholder:text-sw-lightfont
                   focus:outline-none focus:border-sw-blue"
      />
    </div>
  );
}

export function FilterSelect({ value, onChange, options, label }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-[30px] text-[12px] font-semibold text-sw-title border border-sw-darkborder
                 rounded-[3px] px-2 bg-white focus:outline-none focus:border-sw-blue"
    >
      {label && <option value="">{label}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

/** What the active filter is showing, product-style. */
export function FilterCount({ shown, total, noun = 'rows' }) {
  return (
    <span className="text-[12px] font-semibold text-sw-font ml-auto">
      {shown === total ? `${total} ${noun}` : `${shown} of ${total} ${noun}`}
    </span>
  );
}
