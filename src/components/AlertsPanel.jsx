'use client';

import { useMemo, useState } from 'react';
import { Button, Card, Tag, Alert } from './ui';
import {
  findAlerts, composeMessage, composeSubject,
  whatsappLink, mailtoLink, alertRecord, ESCALATE_AFTER_DAYS,
} from '@/lib/alerts';

/**
 * Who is late, and one click to chase them.
 *
 * Alerts are grouped per STAGE rather than per task — a meeting with nine open
 * items is one conversation, not nine messages.
 */
export default function AlertsPanel({ plan, onSent, sentLog = [] }) {
  const [open, setOpen] = useState(null);
  const [preview, setPreview] = useState(null);

  const alerts = useMemo(() => findAlerts(plan), [plan]);

  // What has already gone out for this stage, so nobody is chased twice by accident
  const sentFor = (alert) =>
    sentLog.filter((s) => s.stageId === alert.stageId && s.companyName === plan.companyName);

  if (!plan?.startDate && !alerts.length) {
    return (
      <Alert tone="info">
        <span className="font-black">ⓘ</span>
        <div>
          Set expected dates on the stages below and anything that slips will show up here, with
          the person to chase and a ready-to-send message.
        </div>
      </Alert>
    );
  }

  if (!alerts.length) {
    return (
      <Alert tone="ok">
        <span className="font-black">✓</span>
        <div>
          <b>Nothing overdue.</b> Every stage with an expected date is either complete or still
          has time. Anything that slips will appear here before the next meeting, not after it.
        </div>
      </Alert>
    );
  }

  const escalated = alerts.filter((a) => a.severity.id === 'escalate').length;

  return (
    <div className="space-y-3 implementation-alert-center">
      <Alert tone={escalated ? 'error' : 'warn'}>
        <span className="font-black">⚠</span>
        <div>
          <b>{alerts.length} stage{alerts.length > 1 ? 's need' : ' needs'} chasing.</b>{' '}
          {escalated > 0 && (
            <>
              {escalated} past {ESCALATE_AFTER_DAYS} days, so the supervisor and client POC are
              copied in.{' '}
            </>
          )}
          Each message names what is outstanding and asks for a revised date.
        </div>
      </Alert>

      {alerts.map((a) => {
        const isOpen = open === a.id;
        const already = sentFor(a);
        return (
          <Card key={a.id} className={`implementation-alert-card border-l-[3px] ${a.severity.id === 'escalate' ? 'border-l-sw-red' : 'border-l-sw-orange'}`}>
            <div className="p-4 flex items-start justify-between gap-5 flex-wrap">
              <div className="flex-1 min-w-[260px]">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sw-title text-sm">{a.stageName}</span>
                  <Tag tone={a.severity.tone}>
                    {a.daysLate > 0
                      ? `${a.daysLate} day${a.daysLate > 1 ? 's' : ''} overdue`
                      : a.severity.label}
                  </Tag>
                  {/* which side the next move sits with — chasing the client and
                      finishing our own configuration are different jobs */}
                  {a.side && <Tag tone={a.side.tone}>{a.side.label}</Tag>}
                  {already.length > 0 && (
                    <Tag tone="none">chased {already.length}×</Tag>
                  )}
                </div>
                <div className="text-xs mt-1">
                  {a.pendingCount} of {a.totalCount} items still open
                  {a.owners.length > 0 && <> · waiting on <b className="text-sw-title">{a.owners.join(', ')}</b></>}
                  {' · '}
                  <button onClick={() => setOpen(isOpen ? null : a.id)} className="font-bold text-sw-blue hover:underline">
                    {isOpen ? 'hide' : 'what is outstanding'}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {a.recipients.length === 0 ? (
                  <span className="text-[12px] text-sw-red font-semibold">
                    No contact with a mobile or email — add one above
                  </span>
                ) : (
                  a.recipients.map((r) => (
                    <div key={`${r.name}-${r.role}`} className="flex items-center gap-1.5">
                      <span className="text-[12px] font-semibold text-sw-font">
                        {r.name || '(unnamed)'}
                        <span className="text-sw-lightfont"> · {r.role}</span>
                      </span>
                      <Button
                        variant="white"
                        disabled={!r.mobile}
                        title={r.mobile ? `WhatsApp ${r.mobile}` : 'No mobile number on this contact'}
                        onClick={() => {
                          const url = whatsappLink({ plan, alert: a, recipient: r });
                          if (!url) return;
                          window.open(url, '_blank', 'noopener,noreferrer');
                          onSent?.(alertRecord({ plan, alert: a, recipient: r, channel: 'whatsapp' }));
                        }}
                      >
                        WhatsApp
                      </Button>
                      <Button
                        variant="white"
                        disabled={!r.email}
                        title={r.email ? `Email ${r.email}` : 'No email on this contact'}
                        onClick={() => {
                          const url = mailtoLink({ plan, alert: a, recipient: r });
                          if (!url) return;
                          window.location.href = url;
                          onSent?.(alertRecord({ plan, alert: a, recipient: r, channel: 'email' }));
                        }}
                      >
                        Email
                      </Button>
                      <button
                        onClick={() => setPreview({ alert: a, recipient: r })}
                        className="text-[12px] font-bold text-sw-blue hover:underline"
                      >
                        preview
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {isOpen && (
              <div className="border-t border-sw-border bg-sw-bg px-4 py-3">
                <ul className="text-[13px] space-y-1">
                  {a.pending.map((t) => (
                    <li key={t.name} className="flex items-center gap-2">
                      <span className="text-sw-orange font-black">•</span>
                      <span className="text-sw-title">{t.name}</span>
                      {t.expectedDate && <span className="text-sw-lightfont">expected {t.expectedDate}</span>}
                      {t.participant && <Tag tone="none">{t.participant}</Tag>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
        );
      })}

      {preview && (
        <div
          className="implementation-preview-backdrop fixed inset-0 z-50 flex items-center justify-center p-5"
          onClick={() => setPreview(null)}
        >
          <div className="implementation-preview-dialog bg-white w-full max-w-[600px]" onClick={(e) => e.stopPropagation()}>
            <div className="implementation-preview-head px-5 py-4 border-b border-sw-border">
              <span className="implementation-preview-icon" aria-hidden="true">M</span>
              <div>
              <div className="font-bold text-sw-title text-sm">
                Message to {preview.recipient.name || '(unnamed)'}
              </div>
              <div className="text-[12px] mt-0.5">
                {composeSubject({ plan, alert: preview.alert })}
              </div>
              </div>
            </div>
            <div className="p-5">
              <pre className="whitespace-pre-wrap text-[13px] leading-[1.6] text-sw-title font-sans bg-sw-bg border border-sw-border rounded-[3px] p-4">
                {composeMessage({ plan, alert: preview.alert, recipient: preview.recipient })}
              </pre>
            </div>
            <div className="px-5 py-4 border-t border-sw-border flex justify-end gap-2">
              <Button variant="white" onClick={() => setPreview(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
