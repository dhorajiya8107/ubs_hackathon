'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import { Button, Tag, Alert, Stat, Spinner, InputField, SelectField, toast } from '@/components/ui';
import { TopBar, SideNav, ContentHeader, ContentBody, FilterBar, FilterSelect } from '@/components/Shell';
import {
  STAGES, TOTAL_TASKS, RESPONSIBILITIES, SUBSCRIPTION_PRODUCTS,
  blankPlan, planStats, planToSheet,
} from '@/lib/implementation';
import { sheetFromSpec, downloadStyled } from '@/lib/xlsxStyle';
import {
  savePlan, subscribePlans, getMode, logAlert, subscribeAlerts,
  saveMeeting, deleteMeeting, subscribeMeetings, seedDemoPlans,
} from '@/lib/db';
import AlertsPanel from '@/components/AlertsPanel';
import MeetingLog from '@/components/MeetingLog';
import {
  MEETING_MODULES, meetingStats, meetingsForStage, handoverSheet, filterMeetings,
} from '@/lib/meetings';
import { useSession } from '@/lib/auth';
import { roleOnPlan } from '@/lib/notifications';

const slug = (name) => (name || 'client').replace(/\s+/g, '-').toLowerCase();
const timerSeconds = (task, now = Date.now()) =>
  Math.max(0, Number(task.timeSpentSeconds) || 0) +
  (task.timerStartedAt ? Math.max(0, Math.floor((now - Date.parse(task.timerStartedAt)) / 1000)) : 0);

const formatTimer = (seconds) => {
  const value = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(value / 3600);
  const minutes = Math.floor((value % 3600) / 60);
  const secs = value % 60;
  return [hours, minutes, secs].map((part) => String(part).padStart(2, '0')).join(':');
};

/**
 * Implementation plan — the "Estimated Implementation Plan" sheet, in-product.
 *
 * Progress and slippage are DERIVED from the completion dates rather than typed
 * into a Remarks column, which is the whole point: the tracker can finally see
 * the thing it tracks.
 */
export default function ImplementationPage() {
  const user = useSession();
  const [plans, setPlans] = useState(null);
  const [plan, setPlan] = useState(blankPlan);
  const [saving, setSaving] = useState(false);
  const [stageFilter, setStageFilter] = useState('');
  const [mode, setMode] = useState(getMode);
  const [sentLog, setSentLog] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [savingMeeting, setSavingMeeting] = useState(false);
  const [meetingQuery, setMeetingQuery] = useState('');
  const [meetingModule, setMeetingModule] = useState('');
  const [meetingDate, setMeetingDate] = useState('');
  const [activeView, setActiveView] = useState('overview');
  const [timerNow, setTimerNow] = useState(0);
  const initialAccountLoaded = useRef(false);

  const flash = (m) => toast.success(m);

  useEffect(() => {
    const unsub = subscribePlans((rows) => { setPlans(rows); setMode(getMode()); });
    return () => unsub();
  }, []);

  // Put the two worked examples in place once, so the per-user feed has
  // something to differentiate. Skips anything already there.
  useEffect(() => {
    if (!user) return;
    seedDemoPlans().catch(() => {});   // a failed seed must not block the page
  }, [user]);

  // Chase history, so the panel can show "chased 2x" rather than inviting a third
  useEffect(() => {
    const unsub = subscribeAlerts((rows) => setSentLog(rows || []));
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = subscribeMeetings((rows) => setMeetings(rows || []));
    return () => unsub();
  }, []);

  // Meetings belong to a plan; without a saved plan they would have nothing to
  // hang off, so they are scoped by company name until one exists.
  const planMeetings = useMemo(
    () => meetings.filter((m) => (m.planId && m.planId === plan.id) ||
                                 (!m.planId && m.companyName === plan.companyName)),
    [meetings, plan.id, plan.companyName]
  );
  const mStats = useMemo(() => meetingStats(planMeetings), [planMeetings]);
  const canViewInternal = roleOnPlan(plan, user) !== 'poc';
  const filteredMeetings = useMemo(
    () => filterMeetings(planMeetings, {
      query: meetingQuery,
      module: meetingModule,
      date: meetingDate,
      includeInternal: canViewInternal,
    }),
    [planMeetings, meetingQuery, meetingModule, meetingDate, canViewInternal]
  );
  const meetingFilterActive = Boolean(meetingQuery || meetingModule || meetingDate);

  const onSaveMeeting = async (meeting) => {
    setSavingMeeting(true);
    try {
      await saveMeeting({ ...meeting, planId: plan.id || null, companyName: plan.companyName || '' });
      setMode(getMode());
      flash('Meeting recorded');
    } finally {
      setSavingMeeting(false);
    }
  };

  const onDeleteMeeting = async (id) => {
    setSavingMeeting(true);
    try { await deleteMeeting(id); flash('Meeting removed'); }
    finally { setSavingMeeting(false); }
  };

  const onExportHandover = () => {
    const { sheet, styleMap } = sheetFromSpec(handoverSheet(plan, planMeetings));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet, 'Handover');
    downloadStyled(wb, `handover-${slug(plan.companyName)}.xlsx`, { styleMap });
    flash('Handover pack exported');
  };

  const onAlertSent = async (record) => {
    await logAlert(record);
    setMode(getMode());
    flash(`${record.channel === 'whatsapp' ? 'WhatsApp' : 'Email'} opened for ${record.recipientName || 'contact'}`);
  };

  const stats = useMemo(() => planStats(plan), [plan]);

  // Keep the global reminder bell in sync with unsaved task/date edits. The
  // database subscription catches up after Save; this event closes the gap
  // while the editor and bell are visible together.
  useEffect(() => {
    if (!plan?.id) return;
    window.dispatchEvent(new CustomEvent('sw:plan-live-update', { detail: { plan } }));
  }, [plan]);

  /*
   * Only the accounts this person actually has a role on.
   *
   * The list was every plan in the database, so M. Desai could see — and load —
   * A. Rao's client. Same rule as the reminder feed: owner, supervisor or POC.
   */
  const myPlans = useMemo(
    () => (plans || []).filter((p) => roleOnPlan(p, user)),
    [plans, user]
  );

  // Open the first account the user actually owns. Previously the account chip
  // showed Lakeview while the body still displayed a blank 0/36 draft, forcing
  // an easy-to-miss second click before any useful information appeared.
  useEffect(() => {
    if (!myPlans.length) return;

    const openTarget = (href) => {
      const url = new URL(href || window.location.href, window.location.origin);
      const requestedPlan = url.searchParams.get('plan');
      const requestedView = url.searchParams.get('view');
      const requestedStage = url.searchParams.get('stage');
      const targetPlan = myPlans.find((item) => item.id === requestedPlan);

      setPlan(targetPlan || myPlans[0]);
      if (['overview', 'setup', 'tasks', 'meetings'].includes(requestedView)) {
        setActiveView(requestedView);
      }
      setStageFilter(requestedStage || '');
    };

    if (!initialAccountLoaded.current) {
      initialAccountLoaded.current = true;
      openTarget(window.location.href);
    }

    // Handles a reminder clicked while the user is already on this route; in
    // that case Next.js may preserve the mounted client component.
    const onReminderTarget = (event) => openTarget(event.detail?.href);
    window.addEventListener('sw:implementation-target', onReminderTarget);
    return () => window.removeEventListener('sw:implementation-target', onReminderTarget);
  }, [myPlans]);

  const setField = (k, v) => setPlan((p) => ({ ...p, [k]: v }));

  const setTask = useCallback((stageId, name, patch) => {
    setPlan((p) => ({
      ...p,
      tasks: p.tasks.map((t) =>
        t.stageId === stageId && t.name === name ? { ...t, ...patch } : t
      ),
    }));
  }, []);

  const hasRunningTimer = plan.tasks.some((task) => task.timerStartedAt);
  useEffect(() => {
    if (!hasRunningTimer) return undefined;
    const interval = window.setInterval(() => setTimerNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [hasRunningTimer]);

  const persistTimerPlan = (nextPlan) => {
    if (!nextPlan.id && !nextPlan.companyName?.trim()) return;
    savePlan(nextPlan)
      .then(() => setMode(getMode()))
      .catch(() => toast.error('Timer could not be saved', {
        description: 'Check the connection and try the timer action again.',
      }));
  };

  const startTaskTimer = (stageId, name) => {
    // Event-time snapshot is intentionally impure; it is never evaluated during render.
    // eslint-disable-next-line react-hooks/purity
    const now = Date.now();
    const startedAt = new Date(now).toISOString();
    setTimerNow(now);
    const nextPlan = {
      ...plan,
      tasks: plan.tasks.map((task) => {
        if (task.stageId === stageId && task.name === name) {
          return task.timerStartedAt ? task : { ...task, timerStartedAt: startedAt };
        }
        if (!task.timerStartedAt) return task;
        return {
          ...task,
          timeSpentSeconds: timerSeconds(task, now),
          timerStartedAt: null,
        };
      }),
    };
    setPlan(nextPlan);
    persistTimerPlan(nextPlan);

    // A support user can own several accounts, but only one work timer should
    // run at a time. Stop and persist any timer left running in another plan.
    (myPlans || []).forEach((otherPlan) => {
      if (otherPlan.id === nextPlan.id || !otherPlan.tasks?.some((task) => task.timerStartedAt)) return;
      const stoppedPlan = {
        ...otherPlan,
        tasks: otherPlan.tasks.map((task) => task.timerStartedAt
          ? { ...task, timeSpentSeconds: timerSeconds(task, now), timerStartedAt: null }
          : task),
      };
      persistTimerPlan(stoppedPlan);
    });
  };

  const pauseTaskTimer = (stageId, name) => {
    // Event-time snapshot is intentionally impure; it is never evaluated during render.
    // eslint-disable-next-line react-hooks/purity
    const now = Date.now();
    const nextPlan = {
      ...plan,
      tasks: plan.tasks.map((task) =>
        task.stageId === stageId && task.name === name
          ? { ...task, timeSpentSeconds: timerSeconds(task, now), timerStartedAt: null }
          : task
      ),
    };
    setPlan(nextPlan);
    persistTimerPlan(nextPlan);
  };

  const resetTaskTimer = (stageId, name) => {
    const nextPlan = {
      ...plan,
      tasks: plan.tasks.map((task) =>
        task.stageId === stageId && task.name === name
          ? { ...task, timeSpentSeconds: 0, timerStartedAt: null }
          : task
      ),
    };
    setPlan(nextPlan);
    persistTimerPlan(nextPlan);
  };

  const setContact = (i, patch) =>
    setPlan((p) => ({
      ...p,
      contacts: p.contacts.map((c, idx) => (idx === i ? { ...c, ...patch } : c)),
    }));

  const addContact = () =>
    setPlan((p) => ({
      ...p,
      contacts: [...p.contacts, { name: '', organization: '', responsibility: 'POC', designation: '', mobile: '', email: '' }],
    }));

  const removeContact = (i) =>
    setPlan((p) => ({ ...p, contacts: p.contacts.filter((_, idx) => idx !== i) }));

  /** Fill every blank expected date in a stage from one date. */
  const setStageDate = (stageId, date) =>
    setPlan((p) => ({
      ...p,
      tasks: p.tasks.map((t) => (t.stageId === stageId ? { ...t, expectedDate: date } : t)),
    }));

  const markStageDone = (stageId, date) =>
    setPlan((p) => ({
      ...p,
      tasks: p.tasks.map((t) => (t.stageId === stageId ? { ...t, completionDate: date } : t)),
    }));

  const onSave = async () => {
    if (!plan.companyName.trim()) return toast.error('Company name is required');
    setSaving(true);
    try {
      // Stamp ownership so "how many companies am I running" has an answer, and
      // seed the Implementation contact with whoever is signed in — that row was
      // blank on every plan because nobody thought to type their own name in.
      const owned = {
        ...plan,
        ownerId: plan.ownerId || user?.id || null,
        ownerName: plan.ownerName || user?.name || '',
        contacts: (plan.contacts || []).map((c) =>
          c.responsibility === 'Implementation' && !c.name?.trim() && user
            ? { ...c, name: user.name, email: user.email, designation: c.designation || user.role }
            : c
        ),
      };
      const saved = await savePlan(owned);
      setPlan(saved);
      setMode(getMode());
      toast.success('Implementation plan saved', {
        description: saved._stored === 'firestore'
          ? `${saved.companyName} is up to date and available to the implementation team.`
          : `${saved.companyName} was saved in this browser.`,
      });
    } finally {
      setSaving(false);
    }
  };

  const onExport = () => {
    const spec = planToSheet(plan);
    const { sheet, styleMap } = sheetFromSpec(spec);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet, 'Implementation Plan');
    // freeze the banner so the header stays put while scrolling the 36 tasks
    downloadStyled(wb, `implementation-plan-${slug(plan.companyName)}.xlsx`, {
      styleMap,
      freezeRows: spec.titleRows,
    });
    flash('Exported to Excel');
  };

  const visibleStages = stageFilter
    ? stats.byStage.filter((s) => s.id === stageFilter)
    : stats.byStage;
  const trackedSeconds = stats.byStage.reduce(
    (stageTotal, stage) => stageTotal + stage.tasks.reduce(
      (taskTotal, task) => taskTotal + timerSeconds(task, timerNow), 0
    ), 0
  );
  const activeTask = stats.byStage
    .flatMap((stage) => stage.tasks.map((task) => ({ ...task, stageName: stage.name })))
    .find((task) => task.timerStartedAt);
  const lateStages = stats.byStage.filter((stage) => stage.slipDays > 0).length;
  const viewMeta = {
    overview: {
      eyebrow: 'Implementation command centre',
      title: 'Onboarding health at a glance',
      copy: 'See progress, stage readiness and the follow-ups that need attention before go-live.',
    },
    setup: {
      eyebrow: 'Plan foundation',
      title: 'Client plan setup',
      copy: 'Keep dates, subscribed products and every implementation contact in one shared plan.',
    },
    tasks: {
      eyebrow: 'Live delivery tracker',
      title: 'Stage-by-stage execution',
      copy: 'Track ownership, dates and time spent while completion rolls up automatically.',
    },
    meetings: {
      eyebrow: 'Client memory',
      title: 'Meeting knowledge repository',
      copy: 'Capture decisions, actions and open questions against the stage where the work happened.',
    },
  }[activeView];

  return (
    <>
      <TopBar />
      <div className="sw-shell">
        <SideNav step={0} hasFile={false} />
        <div className="sw-content implementation-workspace">
          <ContentHeader
            count={`${stats.done}/${stats.total}`}
            noun="tasks complete"
            sub={
              plan.companyName
                ? `${plan.companyName}${stats.worstSlip > 0 ? ` · slipped ${stats.worstSlip} day${stats.worstSlip > 1 ? 's' : ''}` : ''}`
                : 'Five gated meetings, 36 tasks — tracked in the product instead of a spreadsheet'
            }
          >
            {activeView === 'overview' && <Button variant="white" onClick={onExport}>Export plan</Button>}
            {activeView === 'meetings' && <Button variant="white" onClick={onExportHandover}>Export handover</Button>}
            {(activeView === 'setup' || activeView === 'tasks') && (
              <Button onClick={onSave} disabled={saving}>
                {saving ? <><Spinner /> Saving</> : activeView === 'setup' ? 'Save plan setup' : 'Save task updates'}
              </Button>
            )}
          </ContentHeader>

          <ContentBody padded={false}>
            {/* The account switcher belongs ABOVE the plan, not below 36 tasks:
                you pick the client first, then work on it. */}
            {myPlans.length > 0 && (
              <div className="implementation-account-bar flex items-center gap-2.5 flex-wrap px-5 py-3 border-b border-sw-border bg-white">
                <span className="text-[12px] font-extrabold uppercase tracking-wider text-sw-font">
                  My accounts
                </span>
                {myPlans.map((p) => {
                  const s = planStats(p);
                  const active = p.id && p.id === plan.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => { setPlan(p); setActiveView('overview'); flash(`Loaded ${p.companyName}`); }}
                      className={
                        'flex items-center gap-2 rounded-[5px] border px-3 h-[34px] transition-colors ' +
                        (active
                          ? 'border-sw-blue bg-sw-lightblue'
                          : 'border-sw-border bg-white hover:border-sw-blue')
                      }
                    >
                      <span className={'text-[13px] font-bold truncate max-w-[190px] ' +
                                       (active ? 'text-sw-blue' : 'text-sw-title')}>
                        {p.companyName || 'Untitled'}
                      </span>
                      <span className="text-[11px] font-semibold text-sw-font">
                        {s.done}/{s.total}
                      </span>
                      {s.worstSlip > 0 && <Tag tone="error">+{s.worstSlip}d</Tag>}
                      <span className="implementation-account-progress" aria-hidden="true">
                        <i style={{ width: `${s.total ? (s.done / s.total) * 100 : 0}%` }} />
                      </span>
                    </button>
                  );
                })}
                <button
                  onClick={() => { setPlan(blankPlan()); setActiveView('setup'); flash('Started a new plan'); }}
                  className="h-[34px] px-3 rounded-[5px] border border-dashed border-sw-darkborder
                             text-[12px] font-bold text-sw-font hover:border-sw-blue hover:text-sw-blue transition-colors"
                >
                  + New
                </button>
              </div>
            )}

            <div className="u_route-tabs" role="tablist" aria-label="Implementation workspace">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'setup', label: 'Plan setup' },
                { id: 'tasks', label: `Tasks (${stats.done}/${stats.total})` },
                { id: 'meetings', label: `Meetings (${mStats.count})` },
              ].map((view) => (
                <button key={view.id} type="button" role="tab"
                  aria-selected={activeView === view.id}
                  onClick={() => setActiveView(view.id)}
                  className={activeView === view.id ? 'u_route-tabs-active' : ''}>
                  {view.label}
                </button>
              ))}
            </div>

            <section className="implementation-view-heading">
              <div>
                <span>{viewMeta.eyebrow}</span>
                <h2>{viewMeta.title}</h2>
                <p>{viewMeta.copy}</p>
              </div>
              <div className={`implementation-health-pill ${stats.worstSlip > 0 ? 'is-risk' : 'is-healthy'}`}>
                <i aria-hidden="true" />
                {stats.worstSlip > 0 ? `${lateStages} stage${lateStages === 1 ? '' : 's'} need attention` : 'Plan is on track'}
              </div>
            </section>

            <div key={activeView} className="implementation-view u_p-20 space-y-5 u_view-enter">
              {activeView === 'overview' && <>
              <div className="implementation-health-alert">
              <Alert tone={stats.worstSlip > 0 ? 'warn' : 'info'}>
                <span className="font-black">{stats.worstSlip > 0 ? '⚠' : 'ⓘ'}</span>
                <div>
                  {stats.worstSlip > 0 ? (
                    <>
                      Worst stage is <b>{stats.worstSlip} day{stats.worstSlip > 1 ? 's' : ''} late</b>.
                      {stats.projectedDays != null && (
                        <> Projected duration <b>{stats.projectedDays} days</b> against a planned {stats.plannedDays}.</>
                      )}
                    </>
                  ) : (
                    <>Progress is <b>derived from completion dates</b>, not typed into a remarks column — so it cannot drift from reality.</>
                  )}
                </div>
              </Alert>
              </div>

              <div className="u_row implementation-metrics">
                <div className="u_col-3"><Stat value={`${stats.percent}%`} label="Complete" tone="blue" /></div>
                <div className="u_col-3"><Stat value={`${stats.done}/${TOTAL_TASKS}`} label="Tasks done" /></div>
                <div className="u_col-3"><Stat value={stats.worstSlip} label="Days slipped" tone={stats.worstSlip > 0 ? 'red' : 'green'} /></div>
                <div className="u_col-3"><Stat value={mStats.count} label="Meetings held" /></div>
              </div>

              {!plan.companyName ? (
                <div className="u_empty-state">
                  <div className="u_empty-state-icon">1</div>
                  <h6>Set up your implementation plan</h6>
                  <p>Add the client, dates and contacts first. The 36-task onboarding plan is already prepared.</p>
                  <Button onClick={() => setActiveView('setup')}>Start plan setup</Button>
                </div>
              ) : (
                <section className="u_content-form u_p-20 implementation-stage-board">
                  <div className="u_content-form-toolbar">
                    <div>
                      <h6>Onboarding stages</h6>
                      <p className="text-[12px] mt-1">Open Tasks to update dates and completion, or Meetings to capture client decisions.</p>
                    </div>
                    <Button variant="white" onClick={() => setActiveView('tasks')}>Open all tasks</Button>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                    {stats.byStage.map((stage, index) => {
                      const percent = stage.total ? Math.round((stage.done / stage.total) * 100) : 0;
                      return (
                      <button key={stage.id} type="button" onClick={() => { setStageFilter(stage.id); setActiveView('tasks'); }}
                        className={`u_stage-card implementation-stage-card is-${stage.status}`}>
                        <span className="u_stage-card-number">{index + 1}</span>
                        <span className="min-w-0">
                          <b>{stage.name}</b>
                          <small>{stage.done} of {stage.total} complete</small>
                        </span>
                        <span className="u_stage-card-progress"><i style={{ width: `${stage.total ? (stage.done / stage.total) * 100 : 0}%` }} /></span>
                        <span className="implementation-stage-footer">
                          <span>{stage.status === 'done' ? 'Completed' : stage.status === 'partial' ? 'In progress' : 'Not started'}</span>
                          <span className={stage.slipDays > 0 ? 'text-sw-red' : ''}>
                            {stage.slipDays > 0 ? `${stage.slipDays}d late` : `${percent}%`}
                          </span>
                        </span>
                      </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Overdue stages first: the reason to open this page is usually
                  to find out who is holding things up. */}
              <AlertsPanel plan={plan} sentLog={sentLog} onSent={onAlertSent} />
              </>}

              {activeView === 'meetings' &&
              <section className="u_content-form u_p-20 implementation-meeting-search">
                <h6>Meeting knowledge</h6>
                <div className="flex items-end gap-3 flex-wrap">
                  <div className="min-w-[260px] flex-1">
                    <InputField label="Search client meeting memory" value={meetingQuery}
                      onChange={setMeetingQuery}
                      infoLabel="Search transcripts, decisions, owners, tickets and configuration changes" />
                  </div>
                  <div className="w-[190px]">
                    <SelectField label="Module" value={meetingModule}
                      onChange={(v) => setMeetingModule(v === 'all' ? '' : v)}
                      options={[{ value: 'all', label: 'All modules' }, ...MEETING_MODULES]}
                    />
                  </div>
                  <div className="w-[170px]">
                    <InputField label="Meeting date" type="date" value={meetingDate}
                      onChange={setMeetingDate} />
                  </div>
                  {meetingFilterActive && (
                    <Button variant="white" onClick={() => {
                      setMeetingQuery(''); setMeetingModule(''); setMeetingDate('');
                    }}>Clear</Button>
                  )}
                </div>
                {meetingFilterActive && (
                  <p className="mt-2 text-[12px] font-semibold text-sw-font">
                    {filteredMeetings.length} of {planMeetings.length} meetings match across this client.
                  </p>
                )}
              </section>
              }

              {/* ---------------------------------------------- plan header */}
              {activeView === 'setup' && <>
              <section className="u_content-form u_p-20 implementation-setup-card">
                <h6>Plan details</h6>
                {/* u_row + u_col-4 — three fields per row, the layout
                    basic-info.jsx uses for every profile section */}
                <div className="u_row">
                  <div className="u_col-4 u_mb-25">
                    <InputField
                      label="Company name"
                      required
                      value={plan.companyName}
                      onChange={(v) => setField('companyName', v)}
                      note="The client's registered name. It titles the exported plan and the handover pack."
                      infoLabel="e.g. Acme Industries Pvt Ltd"
                    />
                  </div>
                  <div className="u_col-4 u_mb-25">
                    <InputField
                      label="Start date"
                      type="date"
                      value={plan.startDate}
                      onChange={(v) => setField('startDate', v)}
                    />
                  </div>
                  <div className="u_col-4 u_mb-25">
                    <InputField
                      label="Expected completion"
                      type="date"
                      value={plan.expectedCompletionDate}
                      onChange={(v) => setField('expectedCompletionDate', v)}
                    />
                  </div>
                  <div className="u_col-4 u_mb-25">
                    <InputField
                      label="Planned duration"
                      value={stats.plannedDays != null ? `${stats.plannedDays} days` : '—'}
                      readOnly
                      disabled
                      infoLabel="Derived from the two dates above"
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <div className={labelCls}>Subscription products</div>
                  <div className="flex gap-2 flex-wrap">
                    {SUBSCRIPTION_PRODUCTS.map((p) => {
                      const on = plan.products.includes(p);
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() =>
                            setField('products', on ? plan.products.filter((x) => x !== p) : [...plan.products, p])
                          }
                          className={
                            'h-[30px] px-3 rounded-[3px] border text-[12px] font-bold transition ' +
                            (on
                              ? 'border-sw-blue bg-sw-blue text-white'
                              : 'border-sw-darkborder bg-white text-sw-font hover:border-sw-blue hover:text-sw-blue')
                          }
                        >
                          {p}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* ------------------------------------------------- contacts */}
              <section className="u_content-form implementation-setup-card implementation-contacts-card">
                <div className="u_content-form-toolbar px-5 pt-5">
                  <h6>Team &amp; points of contact</h6>
                  <Button variant="white" onClick={addContact}>Add contact</Button>
                </div>
                <div className="sw-table sw-table--nowrap">
                  <table>
                    <thead>
                      <tr>
                        {['Name', 'Organization', 'Responsibility', 'Designation', 'Mobile #', 'Email', ''].map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {plan.contacts.map((c, i) => (
                        <tr key={i}>
                          <td><input value={c.name} onChange={(e) => setContact(i, { name: e.target.value })} className={cellCls} placeholder="Full name" /></td>
                          <td><input value={c.organization} onChange={(e) => setContact(i, { organization: e.target.value })} className={cellCls} /></td>
                          <td>
                            <select value={c.responsibility} onChange={(e) => setContact(i, { responsibility: e.target.value })} className={cellSelectCls}>
                              {RESPONSIBILITIES.map((r) => <option key={r} value={r}>{r}</option>)}
                            </select>
                          </td>
                          <td><input value={c.designation} onChange={(e) => setContact(i, { designation: e.target.value })} className={cellCls} /></td>
                          <td><input value={c.mobile} onChange={(e) => setContact(i, { mobile: e.target.value })} className={cellCls} /></td>
                          <td><input value={c.email} onChange={(e) => setContact(i, { email: e.target.value })} className={cellCls} /></td>
                          <td className="text-right">
                            <button onClick={() => removeContact(i)} className="text-[12px] font-bold text-sw-red hover:underline">
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
              </>}
            </div>

            {/* ---------------------------------------------------- tasks */}
            {(activeView === 'tasks' || activeView === 'meetings') && <div className="u_view-enter">
            <FilterBar>
              <FilterSelect
                value={stageFilter}
                onChange={setStageFilter}
                label="All stages"
                options={stats.byStage.map((s) => ({
                  value: s.id,
                  label: `${s.name} (${s.done}/${s.total})`,
                }))}
              />
              {stageFilter && (
                <Button variant="link" onClick={() => setStageFilter('')}>Clear</Button>
              )}
              <span className="text-[12px] font-semibold text-sw-font ml-auto">
                {activeView === 'tasks'
                  ? `${stats.done} of ${stats.total} tasks complete`
                  : `${filteredMeetings.length} meeting${filteredMeetings.length === 1 ? '' : 's'}`}
              </span>
            </FilterBar>

            {activeView === 'tasks' && (
              <section className="u_task-overview" aria-label="Task progress summary">
                <div className="is-progress">
                  <span>Overall progress</span>
                  <strong>{stats.total ? Math.round((stats.done / stats.total) * 100) : 0}%</strong>
                  <small>{stats.done} of {stats.total} tasks completed</small>
                  <i><b style={{ width: `${stats.total ? (stats.done / stats.total) * 100 : 0}%` }} /></i>
                </div>
                <div className="is-time">
                  <span>Total tracked time</span>
                  <strong>{formatTimer(trackedSeconds)}</strong>
                  <small>Across all onboarding stages</small>
                </div>
                <div className={activeTask ? 'is-active' : 'is-idle'}>
                  <span>Active timer</span>
                  <strong>{activeTask ? activeTask.name : 'No timer running'}</strong>
                  <small>{activeTask ? activeTask.stageName : 'Start a task when work begins'}</small>
                </div>
                <div className={lateStages ? 'is-late' : 'is-ready'}>
                  <span>Needs attention</span>
                  <strong>{lateStages}</strong>
                  <small>{lateStages ? `Late stage${lateStages === 1 ? '' : 's'} to review` : 'No stages currently late'}</small>
                </div>
              </section>
            )}

            {visibleStages.map((stage) => (
              <section key={stage.id} className="u_task-stage">
                <div className="u_task-stage__header">
                  <span className="u_task-stage__number">
                    {stats.byStage.findIndex((item) => item.id === stage.id) + 1}
                  </span>
                  <span className="font-bold text-sw-title text-[14px]">{stage.name}</span>
                  <Tag tone={stage.status === 'done' ? 'done' : stage.status === 'partial' ? 'partial' : 'none'}>
                    {stage.done}/{stage.total}
                  </Tag>
                  <Tag tone="info">{stage.kind}</Tag>
                  {stage.slipDays > 0 && <Tag tone="error">+{stage.slipDays}d late</Tag>}
                  <span className="sw-stage-time" title={`Total time spent in ${stage.name}`}>
                    <span className="sw-stage-time__icon" aria-hidden="true">◷</span>
                    <span>Total time</span>
                    <strong>{formatTimer(stage.tasks.reduce((total, task) => total + timerSeconds(task, timerNow), 0))}</strong>
                  </span>

                  <span className="u_task-stage__progress" title={`${stage.done} of ${stage.total} complete`}>
                    <i><b style={{ width: `${stage.total ? (stage.done / stage.total) * 100 : 0}%` }} /></i>
                    <small>{stage.total ? Math.round((stage.done / stage.total) * 100) : 0}%</small>
                  </span>

                  <div className="u_task-stage__dates ml-auto flex items-center gap-2 flex-wrap">
                    <label className="text-[12px] font-semibold text-sw-font">Set expected</label>
                    <input type="date" onChange={(e) => e.target.value && setStageDate(stage.id, e.target.value)}
                      className="h-[30px] text-[12px] border border-sw-darkborder rounded-[3px] px-2 bg-white" />
                    <label className="text-[12px] font-semibold text-sw-font">Mark done</label>
                    <input type="date" onChange={(e) => e.target.value && markStageDone(stage.id, e.target.value)}
                      className="h-[30px] text-[12px] border border-sw-darkborder rounded-[3px] px-2 bg-white" />
                  </div>
                </div>

                {activeView === 'tasks' && <div className="u_task-table sw-table sw-table--nowrap sw-table--hover">
                  <table>
                    <thead>
                      <tr>
                        <th style={{ minWidth: 420 }}>Particulars</th>
                        <th style={{ minWidth: 190 }}>Time spent</th>
                        <th>Expected date</th>
                        <th>Completion date</th>
                        <th>Participants</th>
                        <th>Remarks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stage.tasks.map((t) => (
                        <tr key={t.name} className={t.timerStartedAt ? 'is-running' : t.completionDate ? 'is-complete' : ''}>
                          <td>
                            <div className="flex items-center gap-2.5">
                              <span className={
                                'w-[18px] h-[18px] rounded-full flex items-center justify-center text-[11px] font-black shrink-0 ' +
                                (t.completionDate ? 'bg-sw-green text-white' : 'bg-sw-border text-sw-font')
                              }>
                                {t.completionDate ? '✓' : ''}
                              </span>
                              <span className={t.completionDate ? 'text-sw-title font-semibold' : ''}>{t.name}</span>
                            </div>
                          </td>
                          <td>
                            <div className={'sw-task-timer ' + (t.timerStartedAt ? 'is-running' : t.completionDate ? 'is-complete' : '')}>
                              <span className="sw-task-timer__dot" aria-hidden="true" />
                              <span className="sw-task-timer__value">{formatTimer(timerSeconds(t, timerNow))}</span>
                              <button
                                type="button"
                                onClick={() => t.timerStartedAt ? pauseTaskTimer(stage.id, t.name) : startTaskTimer(stage.id, t.name)}
                                className={'sw-task-timer__action ' + (t.timerStartedAt ? 'is-pause' : 'is-start')}
                                title={t.timerStartedAt ? 'Pause time tracking' : 'Start time tracking'}
                              >
                                {t.timerStartedAt ? 'Pause' : 'Start'}
                              </button>
                              {(timerSeconds(t, timerNow) > 0) && (
                                <button type="button" onClick={() => resetTaskTimer(stage.id, t.name)}
                                  className="sw-task-timer__reset"
                                  title="Reset tracked time">
                                  Reset
                                </button>
                              )}
                            </div>
                          </td>
                          <td>
                            <input type="date" value={t.expectedDate}
                              onChange={(e) => setTask(stage.id, t.name, { expectedDate: e.target.value })}
                              className={cellDateCls} />
                          </td>
                          <td>
                            <input type="date" value={t.completionDate}
                              onChange={(e) => setTask(stage.id, t.name, { completionDate: e.target.value })}
                              className={cellDateCls} />
                          </td>
                          <td>
                            <input value={t.participant} placeholder="—"
                              onChange={(e) => setTask(stage.id, t.name, { participant: e.target.value })}
                              className={cellCls} />
                          </td>
                          <td>
                            <input value={t.remarks} placeholder={t.completionDate ? 'Done' : '—'}
                              onChange={(e) => setTask(stage.id, t.name, { remarks: e.target.value })}
                              className={cellCls} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>}

                {activeView === 'meetings' &&
                <MeetingLog
                  stageId={stage.id}
                  meetings={meetingsForStage(filteredMeetings, stage.id)}
                  contacts={plan.contacts}
                  onSave={onSaveMeeting}
                  onDelete={onDeleteMeeting}
                  busy={savingMeeting}
                  canViewInternal={canViewInternal}
                />
                }
              </section>
            ))}
            </div>}

          </ContentBody>
        </div>
      </div>

    </>
  );
}

const labelCls = 'text-[12px] font-semibold text-sw-font mb-1.5';
const cellCls =
  'w-full min-w-[120px] bg-transparent outline-none text-[14px] focus:ring-1 focus:ring-sw-blue rounded px-1 py-0.5';
const cellDateCls =
  'bg-transparent outline-none text-[13px] focus:ring-1 focus:ring-sw-blue rounded px-1 py-0.5';
const cellSelectCls =
  'text-[13px] font-semibold text-sw-title border border-sw-darkborder rounded-[3px] px-1.5 py-1 bg-white';
