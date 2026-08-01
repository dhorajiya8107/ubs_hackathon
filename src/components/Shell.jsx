'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from './Logo';
import NotificationBell from './NotificationBell';
import UserMenu from './UserMenu';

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

export function TopBar() {
  return (
    <header className="sw-topbar bg-white border-b border-sw-border flex-shrink-0">
      <div className="px-5 h-[61px] flex items-center gap-4">
        <Logo />
        <div className="flex-1" />
        <NotificationBell />
        <UserMenu />
      </div>
    </header>
  );
}

const RECORD_LINKS = [
  { href: '/history', label: 'Import history' },
  { href: '/employees', label: 'Employees' },
  { href: '/master-data', label: 'Master data' },
  { href: '/profiles', label: 'Mapping profiles' },
];

const SUPPORT_LINKS = [
  { screen: 'client/dashboard', label: 'Dashboard' },
  { screen: 'client/tickets', label: 'My tickets' },
  { screen: 'client/meetings', label: 'Meetings' },
  { screen: 'client/implementation', label: 'Implementation' },
  { screen: 'client/kb', label: 'Knowledge base' },
  { screen: 'client/downloads', label: 'Downloads' },
  { screen: 'client/notifications', label: 'Notifications' },
  { screen: 'client/profile', label: 'Profile' },
];

/**
 * The product's side menu: a group row with a rotating chevron over an inner
 * list, active state marked by a 3px blue bar rather than a filled row.
 * Structure and classes follow hrms/src/app-hrms/common/side-menu/index.jsx.
 */
function RailIcon({ type }) {
  const icon = {
    requirements: <><rect x="5" y="4" width="14" height="16" rx="1"/><path d="M9 4V2h6v2M8 9h8M8 13h8M8 17h5"/></>,
    onboarding: <><circle cx="12" cy="8" r="3"/><path d="M6 20c.5-4 2.5-6 6-6s5.5 2 6 6"/></>,
    import: <><path d="M12 3v12M8 11l4 4 4-4M5 20h14"/></>,
    records: <><path d="M4 7h16v13H4zM7 4h10v3M8 11h8M8 15h6"/></>,
    guide: <><path d="M4 5c3-1 5.7-.5 8 1.5V21c-2.3-2-5-2.5-8-1.5zM20 5c-3-1-5.7-.5-8 1.5V21c2.3-2 5-2.5 8-1.5z"/></>,
    support: <><path d="M4 13a8 8 0 0 1 16 0M4 13v5h3v-5zM17 13v5h3v-5zM17 20h-4"/></>,
  }[type];
  return <span className="u_rail-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{icon}</svg></span>;
}

function MenuGroup({ name, railLabel = name, icon, active, open, count, onToggle, children }) {
  return (
    <li
      className={
        'u_sidemenu-has-list' +
        (active ? ' u_sidemenu-item-active' : '') +
        (open ? ' u_sidemenu-item-open' : '')
      }
    >
      <div className="u_sidemenu-item" onClick={onToggle} title={name}>
        <RailIcon type={icon} />
        <p>
          <span className="u_sidemenu-label-full">{name}</span>
          <span className="u_sidemenu-label-rail">{railLabel}</span>
          {count > 0 && <span className="u_sidemenu-item-count">{count}</span>}
        </p>
      </div>
      <ul className="u_sidemenu-item-list">{children}</ul>
    </li>
  );
}

export function SideNav({ step = 1, onGoStep, hasFile }) {
  const pathname = usePathname();
  // The import wizard is one route holding its own step state. Off that route
  // the steps have no handler, so they link back to / instead of being a dead end.
  const onImportRoute = pathname === '/';
  const onRecord = RECORD_LINKS.some((l) => l.href === pathname);

  const [open, setOpen] = useState(() => ({
    requirements: false,
    import: false,
    records: false,
    onboarding: false,
    payrollGuide: false,
    support: false,
  }));
  const toggle = (key) => setOpen((current) => {
    const next = Object.fromEntries(Object.keys(current).map((name) => [name, false]));
    next[key] = !current[key];
    return next;
  });
  const closeMenus = () => setOpen((current) =>
    Object.fromEntries(Object.keys(current).map((name) => [name, false]))
  );
  const hasOpenMenu = Object.values(open).some(Boolean);

  return (
    <nav className="sw-sidebar">
      {hasOpenMenu && (
        <button
          type="button"
          className="u_sidemenu-dismiss"
          aria-label="Close navigation menu"
          onClick={closeMenus}
        />
      )}
      <ul className="u_sidemenu">
        <MenuGroup
          name="Requirement Gathering SOP & Standardisation"
          railLabel="Requirements"
          icon="requirements"
          active={pathname.startsWith('/requirement-gathering')}
          open={open.requirements}
          onToggle={() => toggle('requirements')}
        >
          <li className={pathname === '/requirement-gathering/inquiries' ? 'u_sidemenu-item-list-active' : ''}>
            <Link href="/requirement-gathering/inquiries" className="block">Inquiries</Link>
          </li>
          <li className={pathname === '/requirement-gathering/companies' ? 'u_sidemenu-item-list-active' : ''}>
            <Link href="/requirement-gathering/companies" className="block">Companies</Link>
          </li>
        </MenuGroup>

        <MenuGroup
          name="Onboarding"
          icon="onboarding"
          active={pathname === '/implementation'}
          open={open.onboarding}
          onToggle={() => toggle('onboarding')}
        >
          <li className={pathname === '/implementation' ? 'u_sidemenu-item-list-active' : ''}>
            <Link href="/implementation" className="block">Implementation plan</Link>
          </li>
        </MenuGroup>

        <MenuGroup
          name="Import"
          icon="import"
          active={onImportRoute}
          open={open.import}
          count={onImportRoute ? step : 0}
          onToggle={() => toggle('import')}
        >
          {STEPS.map((s) => {
            const done = onImportRoute && step > s.n;
            const current = onImportRoute && step === s.n;
            // Off-route only step 1 is meaningful — later steps need a loaded file.
            const reachable = onImportRoute ? s.n <= 2 || (hasFile && s.n <= step) : s.n === 1;

            const body = (
              <>
                <span className={'u_step-pip ' + (done ? 'is-done' : current ? 'is-current' : '')}>
                  {done ? '✓' : s.n}
                </span>
                {s.label}
              </>
            );
            const cls =
              (current ? 'u_sidemenu-item-list-active' : '') + (reachable ? '' : ' is-disabled');

            if (!onImportRoute) {
              return reachable ? (
                <li key={s.n} className={cls}>
                  <Link href="/" className="flex items-center">{body}</Link>
                </li>
              ) : (
                <li key={s.n} className={cls}>{body}</li>
              );
            }
            return (
              <li key={s.n} className={cls} onClick={() => reachable && onGoStep?.(s.n)}>
                {body}
              </li>
            );
          })}
        </MenuGroup>

        <MenuGroup
          name="Records"
          icon="records"
          active={onRecord}
          open={open.records}
          onToggle={() => toggle('records')}
        >
          {RECORD_LINKS.map((l) => (
            <li key={l.href} className={pathname === l.href ? 'u_sidemenu-item-list-active' : ''}>
              <Link href={l.href} className="block">{l.label}</Link>
            </li>
          ))}
        </MenuGroup>

        <MenuGroup
          name="HRMS Payroll Guide"
          railLabel="HRMS & Payroll"
          icon="guide"
          active={pathname === '/hrms-payroll-guide'}
          open={open.payrollGuide}
          onToggle={() => toggle('payrollGuide')}
        >
          <li className={pathname === '/hrms-payroll-guide' ? 'u_sidemenu-item-list-active' : ''}>
            <Link href="/hrms-payroll-guide" className="block">Open guide</Link>
          </li>
        </MenuGroup>

        <MenuGroup
          name="Support"
          railLabel="Support"
          icon="support"
          active={pathname === '/support-sync'}
          open={open.support}
          onToggle={() => toggle('support')}
        >
          {SUPPORT_LINKS.map((link, index) => (
            <li
              key={link.screen}
              className={pathname === '/support-sync' && index === 0 ? 'u_sidemenu-item-list-active' : ''}
            >
              <Link
                href={`/support-sync?screen=${link.screen}`}
                className="block"
                onClick={closeMenus}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </MenuGroup>
      </ul>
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
