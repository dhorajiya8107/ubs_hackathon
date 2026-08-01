'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { subscribePlans } from '@/lib/db';
import { useSession, signOut, workloadFor } from '@/lib/auth';
import { planStats } from '@/lib/implementation';
import { Tag } from '@/components/ui';
import { useUserTheme } from '@/lib/theme';

const elapsedSeconds = (task, now) =>
  Math.max(0, Number(task?.timeSpentSeconds) || 0) +
  (task?.timerStartedAt && now
    ? Math.max(0, Math.floor((now - Date.parse(task.timerStartedAt)) / 1000))
    : 0);

const formatElapsed = (seconds) => {
  const value = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(value / 3600);
  const minutes = Math.floor((value % 3600) / 60);
  const secs = value % 60;
  return [hours, minutes, secs].map((part) => String(part).padStart(2, '0')).join(':');
};

/**
 * Who is signed in, and what they are carrying.
 *
 * The shared tracker could never answer "who owns this account" or "how many is
 * this person running" — everyone edited the same sheet. The menu answers both
 * at a glance: the company count on the chip, and each account with its
 * progress and worst slippage underneath.
 *
 * A plan is "theirs" when they are its Implementation contact.
 */
export default function UserMenu() {
  const router = useRouter();
  const user = useSession();
  const [plans, setPlans] = useState([]);
  const [open, setOpen] = useState(false);
  const [timerTick, setTimerTick] = useState(0);
  const ref = useRef(null);
  const { theme, setTheme, syncState } = useUserTheme(user?.id);

  useEffect(() => {
    const unsub = subscribePlans((rows) => setPlans(rows || []));
    return () => unsub?.();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onEsc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const work = useMemo(() => workloadFor(plans, user), [plans, user]);

  const activeTimer = (() => {
    for (const activePlan of work.plans) {
      const task = activePlan.tasks?.find((item) => item.timerStartedAt);
      if (task) return {
        planId: activePlan.id,
        companyName: activePlan.companyName || 'Untitled plan',
        stageId: task.stageId,
        task,
      };
    }
    return null;
  })();
  const activeTimerStartedAt = activeTimer?.task.timerStartedAt;

  useEffect(() => {
    if (!activeTimerStartedAt) return undefined;
    const interval = window.setInterval(() => setTimerTick(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [activeTimerStartedAt]);

  const activeTimerValue = activeTimer
    ? formatElapsed(elapsedSeconds(activeTimer.task, timerTick || Date.parse(activeTimer.task.timerStartedAt)))
    : null;

  const accounts = useMemo(
    () => work.plans.map((p) => {
      const s = planStats(p);
      return {
        id: p.id,
        name: p.companyName || 'Untitled plan',
        percent: s.percent,
        done: s.done,
        total: s.total,
        slip: s.worstSlip,
      };
    }).sort((a, b) => b.slip - a.slip),
    [work.plans]
  );

  if (!user) return null;

  const out = () => { signOut(); router.push('/login'); };

  return (
    <div className="relative flex items-center gap-2" ref={ref}>
      {activeTimer && (
        <button
          type="button"
          className="sw-profile-timer"
          title={`Timer running: ${activeTimer.task.name}`}
          aria-label="Open profile to view the active work timer"
          onClick={() => setOpen(true)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
            <path d="M12 8v4.5l3 1.8M9.5 3h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="sw-profile-timer__status" aria-hidden="true" />
        </button>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Signed in as ${user.name}`}
        className="flex items-center gap-2.5 h-[34px] pl-1 pr-2.5 rounded-[5px] border border-sw-border
                   bg-white hover:border-sw-blue transition-colors"
      >
        <span className="w-[26px] h-[26px] rounded-full bg-sw-lightblue text-sw-blue
                         text-[10px] font-extrabold flex items-center justify-center">
          {user.initials}
        </span>
        <span className="text-left leading-none hidden sm:block">
          <span className="block text-[12px] font-bold text-sw-title">{user.name}</span>
          <span className="block text-[10px] font-semibold text-sw-font mt-0.5">
            {work.companies} {work.companies === 1 ? 'company' : 'companies'}
          </span>
        </span>
        <svg width="9" height="6" viewBox="0 0 10 6" aria-hidden className="text-sw-font">
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-[42px] w-[330px] max-h-[440px] z-50 flex flex-col
                        bg-white border border-sw-border rounded-[5px]
                        shadow-[0_4px_16px_rgba(30,37,56,0.12)] sw-rise">
          <div className="px-4 py-3.5 border-b border-sw-border flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-sw-lightblue text-sw-blue
                             text-[12px] font-extrabold flex items-center justify-center flex-shrink-0">
              {user.initials}
            </span>
            <div className="min-w-0">
              <div className="text-[13px] font-bold text-sw-title truncate">{user.name}</div>
              <div className="text-[12px] text-sw-font truncate">{user.email}</div>
              <div className="mt-1"><Tag tone="info">{user.role}</Tag></div>
            </div>
          </div>

          {activeTimer && (
            <Link
              href={`/implementation?plan=${encodeURIComponent(activeTimer.planId)}&view=tasks&stage=${encodeURIComponent(activeTimer.stageId)}`}
              onClick={() => setOpen(false)}
              className="sw-profile-active-timer"
            >
              <span className="sw-profile-active-timer__head">
                <span><i /> Active timer</span>
                <strong>{activeTimerValue}</strong>
              </span>
              <span className="sw-profile-active-timer__task">{activeTimer.task.name}</span>
              <span className="sw-profile-active-timer__company">{activeTimer.companyName} · Open task</span>
            </Link>
          )}

          <div className="px-4 py-2.5 border-b border-sw-border flex items-center justify-between">
            <span className="text-[12px] font-bold text-sw-font uppercase tracking-wider">
              Managing
            </span>
            <span className="text-[13px] font-extrabold text-sw-title">
              {work.companies} {work.companies === 1 ? 'company' : 'companies'}
            </span>
          </div>

          <div className="px-4 py-3 border-b border-sw-border flex items-center justify-between gap-4">
            <div>
              <span className="block text-[12px] font-bold text-sw-title">Appearance</span>
              <span className="block text-[10px] text-sw-font mt-0.5">
                {syncState === 'saving' ? 'Saving…' : syncState === 'synced' ? 'Synced across devices' :
                  syncState === 'local' ? 'Saved on this device only' : 'Loading preference…'}
              </span>
            </div>
            <div className="u_theme-switch" role="group" aria-label="Color theme">
              <button type="button" aria-pressed={theme === 'light'}
                className={theme === 'light' ? 'is-active' : ''}
                onClick={() => setTheme('light')} title="Use light mode">
                <span aria-hidden>☀</span> Light
              </button>
              <button type="button" aria-pressed={theme === 'dark'}
                className={theme === 'dark' ? 'is-active' : ''}
                onClick={() => setTheme('dark')} title="Use dark mode">
                <span aria-hidden>☾</span> Dark
              </button>
            </div>
          </div>

          <div className="overflow-y-auto">
            {accounts.length === 0 && (
              <p className="px-4 py-5 text-[12px]">
                No accounts yet. A plan becomes yours when you are named as its
                <b className="text-sw-title"> Implementation</b> contact.
              </p>
            )}
            {accounts.map((a) => (
              <Link
                key={a.id}
                href="/implementation"
                onClick={() => setOpen(false)}
                className="block px-4 py-2.5 border-b border-sw-border last:border-b-0 hover:bg-sw-row transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-bold text-sw-title truncate">{a.name}</span>
                  {a.slip > 0
                    ? <Tag tone="error">{a.slip}d late</Tag>
                    : <Tag tone="done">on track</Tag>}
                </div>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="flex-1 h-1.5 rounded-full bg-sw-border overflow-hidden">
                    <span
                      className={'block h-full rounded-full ' + (a.slip > 0 ? 'bg-sw-orange' : 'bg-sw-green')}
                      style={{ width: `${a.percent}%` }}
                    />
                  </span>
                  <span className="text-[11px] font-semibold text-sw-font whitespace-nowrap">
                    {a.done}/{a.total}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <button
            onClick={out}
            className="px-4 py-3 text-[13px] font-bold text-sw-red text-left border-t border-sw-border
                       hover:bg-sw-row transition-colors"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
