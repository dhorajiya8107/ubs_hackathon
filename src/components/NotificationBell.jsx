'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { subscribePlans, subscribeMeetings } from '@/lib/db';
import {
  buildNotifications, markRead, readMap, readMapServer, readIdsFor, subscribeRead,
} from '@/lib/notifications';
import { useSession } from '@/lib/auth';
import { toast } from '@/components/ui';

/**
 * Global reminder bell.
 *
 * Lives in the top bar so a date that has arrived — or gone past — reaches
 * someone on whatever screen they happen to be on. It subscribes to plans and
 * meetings itself rather than taking props, because the top bar is rendered by
 * every page and none of them hold this data.
 *
 * Colours are the product's four: blue for "today", orange for late, red once
 * it escalates.
 */

const TOAST_ID = 'sw-reminders';
const ANNOUNCED_KEY = 'sw.notifications.announced';

/* Which side the next move sits with. "3 days late" is not actionable on its
   own — chasing the client and finishing our own configuration are different
   jobs, so the feed says which one it is. */
const SIDE_TAG = {
  client:     { label: 'Client',     cls: 'bg-[#ffa70015] text-sw-orange' },
  internal:   { label: 'Us',         cls: 'bg-[#007aff15] text-sw-blue' },
  unassigned: { label: 'Unassigned', cls: 'bg-[#ff696115] text-sw-red' },
};

const TONE = {
  info:  { dot: 'bg-sw-blue',   text: 'text-sw-blue',   bg: 'bg-[#007aff15]', label: 'Due today' },
  warn:  { dot: 'bg-sw-orange', text: 'text-sw-orange', bg: 'bg-[#ffa70015]', label: 'Overdue' },
  error: { dot: 'bg-sw-red',    text: 'text-sw-red',    bg: 'bg-[#ff696115]', label: 'Escalated' },
  ok:    { dot: 'bg-sw-green',  text: 'text-sw-green',  bg: 'bg-[#60b15815]', label: 'Done' },
};

export default function NotificationBell() {
  const user = useSession();
  const [plans, setPlans] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const announced = useRef(null);
  const liveEditPending = useRef(false);

  // localStorage is an external store; subscribing to it beats syncing it into
  // state inside an effect, which would cascade a render on every mount.
  const readAll = useSyncExternalStore(subscribeRead, readMap, readMapServer);

  useEffect(() => {
    const a = subscribePlans((rows) => setPlans(rows || []));
    const b = subscribeMeetings((rows) => setMeetings(rows || []));
    return () => { a?.(); b?.(); };
  }, []);

  // The implementation editor keeps changes locally until Save is pressed.
  // Listen for that live draft so the bell never shows yesterday's task count
  // while the user is looking at the updated plan on the same screen.
  useEffect(() => {
    const onPlanUpdate = (event) => {
      const next = event.detail?.plan;
      if (!next?.id) return;
      liveEditPending.current = true;
      setPlans((current) => {
        const found = current.some((item) => item.id === next.id);
        return found
          ? current.map((item) => (item.id === next.id ? next : item))
          : [...current, next];
      });
    };
    window.addEventListener('sw:plan-live-update', onPlanUpdate);
    return () => window.removeEventListener('sw:plan-live-update', onPlanUpdate);
  }, []);

  // Scoped to whoever is signed in — otherwise every account sees the same feed.
  const items = useMemo(() => buildNotifications(plans, meetings, user), [plans, meetings, user]);
  const readSet = useMemo(() => new Set(readIdsFor(readAll, user?.id)), [readAll, user?.id]);
  const unread = items.filter((n) => !readSet.has(n.id));

  // One summary toast per session — firing one per item would bury the screen
  // the moment a plan has a bad week. Suppressed while the panel is open, and
  // dismissed the moment it opens: the toast and the panel were saying the same
  // thing on top of each other.
  useEffect(() => {
    if (open) { toast.dismiss(TOAST_ID); return; }
    if (!user?.id || !unread.length) return;

    // TopBar is rendered by each route, so this component unmounts and mounts
    // again during navigation. A ref only survives one mount and therefore
    // replayed the same toast on every section. Persist the exact unread set for
    // this browser session: navigation stays quiet, while a genuinely new or
    // escalated reminder (whose id changes) is announced once.
    const signature = unread.map((item) => item.id).sort().join('|');
    const announcement = `${user.id}:${signature}`;
    // Task editing already has visible feedback in the table. Refresh the bell
    // silently instead of throwing a toast after every date or checkbox edit.
    if (liveEditPending.current) {
      liveEditPending.current = false;
      announced.current = announcement;
      try { window.sessionStorage.setItem(ANNOUNCED_KEY, announcement); } catch {}
      return;
    }
    let previous = null;
    try { previous = window.sessionStorage.getItem(ANNOUNCED_KEY); } catch {}
    if (announced.current === announcement || previous === announcement) return;
    announced.current = announcement;
    try { window.sessionStorage.setItem(ANNOUNCED_KEY, announcement); } catch {}

    const worst = unread[0];
    const rest = unread.length - 1;
    const level = worst.tone === 'error' ? 'error' : worst.tone === 'warn' ? 'warning' : 'info';
    toast[level](worst.title, {
      id: TOAST_ID,
      description: rest > 0 ? `${worst.body} +${rest} more reminder${rest === 1 ? '' : 's'}` : worst.body,
      action: { label: 'View', onClick: () => setOpen(true) },
    });
  }, [unread, open, user?.id]);

  // click-away
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    };
    const onEsc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const markAllRead = () => markRead(user?.id, items.map((n) => n.id));

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        aria-label={`Notifications${unread.length ? `, ${unread.length} unread` : ''}`}
        onClick={() => setOpen((o) => !o)}
        className="relative w-[34px] h-[34px] rounded-[5px] border border-sw-border bg-white
                   flex items-center justify-center text-sw-font
                   hover:border-sw-blue hover:text-sw-blue transition-colors"
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M12 3a6 6 0 0 0-6 6v3.6l-1.4 2.3A1 1 0 0 0 5.5 16.5h13a1 1 0 0 0 .9-1.6L18 12.6V9a6 6 0 0 0-6-6Z"
            stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"
          />
          <path d="M9.5 19a2.5 2.5 0 0 0 5 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        {unread.length > 0 && (
          <span
            className="u_notification-badge absolute -top-1.5 -right-1.5 min-w-[17px] h-[17px] px-1 rounded-full
                       bg-sw-red text-white text-[10px] leading-[17px] font-extrabold text-center"
          >
            {unread.length > 9 ? '9+' : unread.length}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 top-[42px] w-[380px] max-h-[460px] z-50 flex flex-col
                     bg-white border border-sw-border rounded-[5px]
                     shadow-[0_4px_16px_rgba(30,37,56,0.12)] sw-rise"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-sw-border">
            <span className="text-[13px] font-bold text-sw-title">
              Reminders{unread.length > 0 && <span className="text-sw-font font-semibold"> · {unread.length} new</span>}
            </span>
            {items.length > 0 && (
              <button
                onClick={markAllRead}
                className="text-[12px] font-bold text-sw-blue hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="overflow-y-auto">
            {items.length === 0 && (
              <p className="px-4 py-6 text-[13px] text-center">
                Nothing due. Reminders appear here the day a scheduled date arrives, and again
                each day it stays open.
              </p>
            )}

            {items.map((n) => {
              const t = TONE[n.tone] || TONE.info;
              const isUnread = !readSet.has(n.id);
              return (
                <Link
                  key={n.id}
                  href={n.href}
                  onClick={() => {
                    markRead(user?.id, [n.id]);
                    setOpen(false);
                    if (n.href.startsWith('/implementation')) {
                      window.dispatchEvent(new CustomEvent('sw:implementation-target', {
                        detail: { href: n.href },
                      }));
                    }
                  }}
                  className={
                    'flex gap-3 px-4 py-3 border-b border-sw-border last:border-b-0 ' +
                    'hover:bg-sw-row transition-colors ' + (isUnread ? 'bg-white' : 'opacity-65')
                  }
                >
                  <span className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${t.dot}`} />
                  <span className="min-w-0">
                    {/* the company this belongs to, so a person running several
                        accounts can tell them apart at a glance */}
                    {n.company && (
                      <span className="block text-[11px] font-extrabold uppercase tracking-wider text-sw-lightfont mb-0.5 truncate">
                        {n.company}
                      </span>
                    )}
                    <span className="flex items-center gap-2 flex-wrap">
                      <span className="text-[13px] font-bold text-sw-title">{n.title}</span>
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-[3px] ${t.bg} ${t.text}`}
                      >
                        {t.label}
                      </span>
                      {n.side && SIDE_TAG[n.side] && (
                        <span
                          className={`text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-[3px] ${SIDE_TAG[n.side].cls}`}
                        >
                          {SIDE_TAG[n.side].label}
                        </span>
                      )}
                    </span>
                    <span className="block text-[12px] text-sw-font mt-0.5">{n.body}</span>
                    {n.meta && (
                      <span className={`block text-[11px] font-semibold mt-0.5 ${t.text}`}>{n.meta}</span>
                    )}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
