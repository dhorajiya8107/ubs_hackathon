'use client';

import { useMemo, useState } from 'react';
import { Alert, Button, Card, EmptyState, Stat, Tag } from '@/components/ui';
import {
  TopBar, SideNav, ContentHeader, ContentBody, FilterBar, FilterSearch, FilterSelect, FilterCount,
} from '@/components/Shell';
import {
  SUPPORT_CLIENTS, SUPPORT_MEETINGS, SUPPORT_TICKETS,
  supportClient, supportUser,
} from '@/lib/supportSync';

const priorityTone = { Critical: 'error', High: 'warn', Medium: 'partial', Low: 'none' };
const statusTone = {
  Resolved: 'done', Completed: 'done', Scheduled: 'info', 'Meeting Scheduled': 'info',
  'In Progress': 'partial', Testing: 'partial', Reopened: 'error', 'Waiting For Client': 'warn',
};
const riskTone = { green: 'done', yellow: 'warn', red: 'error' };

const fmtDate = (value) => new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const fmtDateTime = (value) => new Date(value).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function SupportSyncPage() {
  const [view, setView] = useState('dashboard');
  const [query, setQuery] = useState('');
  const [priority, setPriority] = useState('');
  const [status, setStatus] = useState('');
  const [clientId, setClientId] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);

  const tickets = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return SUPPORT_TICKETS.filter((ticket) => {
      if (priority && ticket.priority !== priority) return false;
      if (status && ticket.status !== status) return false;
      if (clientId && ticket.clientId !== clientId) return false;
      if (!needle) return true;
      const client = supportClient(ticket.clientId);
      return [ticket.id, ticket.subject, ticket.module, ticket.category, client?.name]
        .filter(Boolean).join(' ').toLowerCase().includes(needle);
    });
  }, [query, priority, status, clientId]);

  const openTickets = SUPPORT_TICKETS.filter((ticket) => !['Resolved', 'Closed'].includes(ticket.status));
  const critical = openTickets.filter((ticket) => ticket.priority === 'Critical');
  const breached = openTickets.filter((ticket) => ticket.sla === 'breached');
  const upcoming = SUPPORT_MEETINGS.filter((meeting) => new Date(meeting.date) > new Date());
  const selected = selectedTicket && SUPPORT_TICKETS.find((ticket) => ticket.id === selectedTicket);

  const clearFilters = () => { setQuery(''); setPriority(''); setStatus(''); setClientId(''); };

  return (
    <>
      <TopBar />
      <div className="sw-shell">
        <SideNav step={0} hasFile={false} />
        <div className="sw-content">
          <ContentHeader noun="SupportSync 360"
            sub="Client health, support tickets and meeting context in one workspace">
            {view !== 'tickets' && <Button onClick={() => setView('tickets')}>Open ticket queue</Button>}
          </ContentHeader>

          <div className="u_route-tabs" role="tablist" aria-label="SupportSync workspace">
            {[
              ['dashboard', 'Command centre'],
              ['tickets', `Tickets (${openTickets.length})`],
              ['meetings', `Meetings (${SUPPORT_MEETINGS.length})`],
              ['clients', `Clients (${SUPPORT_CLIENTS.length})`],
            ].map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={view === id}
                className={view === id ? 'u_route-tabs-active' : ''} onClick={() => setView(id)}>
                {label}
              </button>
            ))}
          </div>

          <ContentBody padded={false}>
            <div key={view} className="u_view-enter">
              {view === 'dashboard' && (
                <Dashboard openTickets={openTickets} critical={critical} breached={breached}
                  upcoming={upcoming} onOpenTickets={() => setView('tickets')}
                  onOpenMeetings={() => setView('meetings')} onTicket={setSelectedTicket} />
              )}
              {view === 'tickets' && (
                <TicketQueue tickets={tickets} query={query} setQuery={setQuery}
                  priority={priority} setPriority={setPriority} status={status} setStatus={setStatus}
                  clientId={clientId} setClientId={setClientId} clearFilters={clearFilters}
                  onTicket={setSelectedTicket} />
              )}
              {view === 'meetings' && <MeetingList meetings={SUPPORT_MEETINGS} onTicket={(id) => { setSelectedTicket(id); }} />}
              {view === 'clients' && <ClientGrid onTickets={(id) => { setClientId(id); setView('tickets'); }} />}
            </div>
          </ContentBody>
        </div>
      </div>

      {selected && <TicketDrawer ticket={selected} onClose={() => setSelectedTicket(null)} />}
    </>
  );
}

function Dashboard({ openTickets, critical, breached, upcoming, onOpenTickets, onOpenMeetings, onTicket }) {
  const attention = openTickets.filter((ticket) => ticket.priority === 'Critical' || ticket.sla !== 'healthy').slice(0, 5);
  return (
    <div className="u_p-20 space-y-5">
      <div className="support-hero">
        <div>
          <span className="support-live"><i /> Live support workspace</span>
          <h2>Good afternoon. Here&apos;s what needs attention.</h2>
          <p>Every client issue, implementation risk and meeting is connected to the same account context.</p>
        </div>
        <div className="flex gap-2 flex-wrap"><Button onClick={onOpenTickets}>Review queue</Button><Button variant="white" onClick={onOpenMeetings}>View meetings</Button></div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat value={openTickets.length} label="Open tickets" tone="blue" />
        <Stat value={critical.length} label="Critical open" tone="red" />
        <Stat value={breached.length} label="SLA breached" tone="red" />
        <Stat value={upcoming.length} label="Upcoming meetings" tone="green" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
        <Card className="overflow-hidden">
          <div className="support-section-head"><div><h6>Needs attention now</h6><p>Prioritised by severity and SLA exposure</p></div><Button variant="link" onClick={onOpenTickets}>View all tickets</Button></div>
          <div className="divide-y divide-sw-border">
            {attention.map((ticket) => <TicketCompact key={ticket.id} ticket={ticket} onClick={() => onTicket(ticket.id)} />)}
          </div>
        </Card>
        <Card className="p-5">
          <div className="support-section-head !p-0 !pb-4"><div><h6>Client health</h6><p>Onboarding progress and adoption</p></div></div>
          <div className="space-y-4">
            {SUPPORT_CLIENTS.map((client) => (
              <div key={client.id}>
                <div className="flex items-center gap-2 mb-1.5">
                  <ClientAvatar client={client} />
                  <span className="font-bold text-sw-title text-[12px] flex-1">{client.short}</span>
                  <Tag tone={riskTone[client.risk]}>{client.health}% health</Tag>
                </div>
                <div className="support-progress"><i style={{ width: `${client.progress}%` }} /></div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function TicketQueue(props) {
  const statuses = [...new Set(SUPPORT_TICKETS.map((ticket) => ticket.status))];
  return (
    <>
      <div className="p-5 pb-0">
        <Alert tone={props.tickets.some((ticket) => ticket.sla === 'breached') ? 'warn' : 'info'}>
          <span className="font-black">!</span><div><b>Work the queue by urgency.</b> Critical and breached tickets stay visible until resolved.</div>
        </Alert>
      </div>
      <div className="mt-5">
        <FilterBar>
          <FilterSearch value={props.query} onChange={props.setQuery} placeholder="Search ticket, client or module" />
          <FilterSelect value={props.priority} onChange={props.setPriority} label="All priorities"
            options={['Critical', 'High', 'Medium', 'Low'].map((value) => ({ value, label: value }))} />
          <FilterSelect value={props.status} onChange={props.setStatus} label="All statuses"
            options={statuses.map((value) => ({ value, label: value }))} />
          <FilterSelect value={props.clientId} onChange={props.setClientId} label="All clients"
            options={SUPPORT_CLIENTS.map((client) => ({ value: client.id, label: client.short }))} />
          {(props.query || props.priority || props.status || props.clientId) && <Button variant="link" onClick={props.clearFilters}>Clear</Button>}
          <FilterCount shown={props.tickets.length} total={SUPPORT_TICKETS.length} noun="tickets" />
        </FilterBar>
        {props.tickets.length ? (
          <div className="sw-table sw-table--nowrap sw-table--hover">
            <table><thead><tr>{['Ticket', 'Subject', 'Priority', 'Status', 'Client', 'Owner', 'Updated', 'SLA', ''].map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>{props.tickets.map((ticket) => <TicketRow key={ticket.id} ticket={ticket} onClick={() => props.onTicket(ticket.id)} />)}</tbody>
            </table>
          </div>
        ) : <div className="p-5"><EmptyState title="No tickets match" description="Clear one or more filters to see the queue." /></div>}
      </div>
    </>
  );
}

function TicketRow({ ticket, onClick }) {
  const client = supportClient(ticket.clientId); const owner = supportUser(ticket.assignee);
  return <tr onClick={onClick} className="cursor-pointer">
    <td className="font-bold text-sw-blue">{ticket.id}</td>
    <td className="max-w-[420px]"><b className="block truncate text-sw-title">{ticket.subject}</b><small>{ticket.module} · {ticket.category}</small></td>
    <td><Tag tone={priorityTone[ticket.priority]}>{ticket.priority}</Tag></td><td><Tag tone={statusTone[ticket.status] || 'none'}>{ticket.status}</Tag></td>
    <td><span className="flex items-center gap-2"><ClientAvatar client={client} />{client.short}</span></td>
    <td>{owner ? <span className="flex items-center gap-2"><UserAvatar user={owner} />{owner.name.split(' ')[0]}</span> : <Tag tone="none">Unassigned</Tag>}</td>
    <td>{fmtDate(ticket.updatedAt)}</td><td><Tag tone={ticket.sla === 'breached' ? 'error' : ticket.sla === 'risk' ? 'warn' : 'done'}>{ticket.sla}</Tag></td><td>›</td>
  </tr>;
}

function TicketCompact({ ticket, onClick }) { const client = supportClient(ticket.clientId); return <button onClick={onClick} className="support-ticket-compact"><span className="support-priority-dot" data-priority={ticket.priority} /><span className="min-w-0 flex-1"><b>{ticket.subject}</b><small>{ticket.id} · {client.short} · {ticket.module}</small></span><Tag tone={ticket.sla === 'breached' ? 'error' : 'warn'}>{ticket.sla}</Tag><span>›</span></button>; }

function MeetingList({ meetings, onTicket }) {
  return <div className="u_p-20"><div className="grid gap-4 lg:grid-cols-2">{meetings.map((meeting) => { const client = supportClient(meeting.clientId); const host = supportUser(meeting.host); return <Card key={meeting.id} className="support-meeting-card p-5"><div className="flex justify-between gap-3"><span className="support-calendar"><b>{new Date(meeting.date).getDate()}</b><small>{new Date(meeting.date).toLocaleString('en', { month: 'short' })}</small></span><Tag tone={statusTone[meeting.status]}>{meeting.status}</Tag></div><h6>{meeting.title}</h6><p>{meeting.agenda}</p><div className="support-meeting-meta"><span>{fmtDateTime(meeting.date)}</span><span>{meeting.duration} min</span><span>{client.short}</span></div><div className="flex items-center justify-between mt-4 pt-3 border-t border-sw-border"><span className="flex items-center gap-2"><UserAvatar user={host} /><small>Hosted by <b>{host.name}</b></small></span>{meeting.ticketId && <Button variant="link" onClick={() => onTicket(meeting.ticketId)}>{meeting.ticketId}</Button>}</div></Card>; })}</div></div>;
}

function ClientGrid({ onTickets }) { return <div className="u_p-20"><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{SUPPORT_CLIENTS.map((client) => { const count = SUPPORT_TICKETS.filter((ticket) => ticket.clientId === client.id && !['Resolved', 'Closed'].includes(ticket.status)).length; return <Card key={client.id} className="support-client-card p-5"><div className="flex items-start justify-between"><ClientAvatar client={client} large /><Tag tone={riskTone[client.risk]}>{client.risk} risk</Tag></div><h6>{client.name}</h6><p>{client.industry} · {client.employees.toLocaleString('en-IN')} employees</p><div className="grid grid-cols-3 gap-2 my-4"><MiniMetric value={`${client.health}%`} label="Health" /><MiniMetric value={`${client.adoption}%`} label="Adoption" /><MiniMetric value={count} label="Open" /></div><div className="support-progress mb-4"><i style={{ width: `${client.progress}%` }} /></div><Button variant="white" onClick={() => onTickets(client.id)}>View client tickets</Button></Card>; })}</div></div>; }

function TicketDrawer({ ticket, onClose }) { const client = supportClient(ticket.clientId); const owner = supportUser(ticket.assignee); const meetings = SUPPORT_MEETINGS.filter((meeting) => meeting.ticketId === ticket.id); return <div className="support-drawer-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><aside className="support-drawer u_view-enter"><div className="support-drawer-head"><div><span>{ticket.id}</span><h3>{ticket.subject}</h3></div><button onClick={onClose} aria-label="Close">×</button></div><div className="p-5 space-y-5"><div className="flex gap-2 flex-wrap"><Tag tone={priorityTone[ticket.priority]}>{ticket.priority}</Tag><Tag tone={statusTone[ticket.status] || 'none'}>{ticket.status}</Tag><Tag tone={ticket.sla === 'breached' ? 'error' : 'done'}>SLA {ticket.sla}</Tag></div><Detail label="Client"><span className="flex items-center gap-2"><ClientAvatar client={client} />{client.name}</span></Detail><Detail label="Assigned to">{owner ? <span className="flex items-center gap-2"><UserAvatar user={owner} />{owner.name} · {owner.team}</span> : 'Unassigned'}</Detail><Detail label="Context">{ticket.module} · {ticket.category}</Detail><Detail label="Created">{fmtDateTime(ticket.createdAt)}</Detail><section><h6 className="mb-2">Connected meetings</h6>{meetings.length ? meetings.map((meeting) => <div key={meeting.id} className="rounded border border-sw-border p-3 mb-2"><b className="text-sw-title text-[12px]">{meeting.title}</b><small className="block mt-1">{fmtDateTime(meeting.date)}</small></div>) : <p className="text-[12px]">No meetings linked yet.</p>}</section></div></aside></div>; }

function Detail({ label, children }) { return <div className="support-detail"><span>{label}</span><div>{children}</div></div>; }
function ClientAvatar({ client, large }) { return <span className={`support-avatar ${large ? 'support-avatar-lg' : ''}`}>{client.initials}</span>; }
function UserAvatar({ user }) { return <span className="support-user-avatar" style={{ background: user.color }}>{user.initials}</span>; }
function MiniMetric({ value, label }) { return <div className="support-mini-metric"><b>{value}</b><small>{label}</small></div>; }
