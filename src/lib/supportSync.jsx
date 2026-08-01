const hoursAgo = (hours) => new Date(Date.now() - hours * 3600000).toISOString();
const hoursAhead = (hours) => new Date(Date.now() + hours * 3600000).toISOString();

export const SUPPORT_USERS = {
  'U-01': { name: 'Priya Menon', initials: 'PM', team: 'Payroll Pod', color: '#0b57d0' },
  'U-02': { name: 'Arjun Nair', initials: 'AN', team: 'Attendance Pod', color: '#7c3aed' },
  'U-03': { name: 'Sneha Kulkarni', initials: 'SK', team: 'Onboarding Pod', color: '#0891b2' },
  'U-04': { name: 'Rohan Desai', initials: 'RD', team: 'Core HRMS Pod', color: '#db2777' },
  'U-05': { name: 'Fatima Sheikh', initials: 'FS', team: 'Onboarding Pod', color: '#ea580c' },
  'U-06': { name: 'Karan Malhotra', initials: 'KM', team: 'Core HRMS Pod', color: '#16a34a' },
};

export const SUPPORT_CLIENTS = [
  { id: 'CL-01', name: 'Nexora Retail Pvt Ltd', short: 'Nexora', initials: 'NR', industry: 'Retail', employees: 1240, health: 78, adoption: 71, progress: 66, risk: 'yellow' },
  { id: 'CL-02', name: 'Vertex Logistics Ltd', short: 'Vertex', initials: 'VL', industry: 'Logistics', employees: 3800, health: 62, adoption: 48, progress: 41, risk: 'yellow' },
  { id: 'CL-03', name: 'BlueOrbit Fintech', short: 'BlueOrbit', initials: 'BO', industry: 'Fintech', employees: 460, health: 91, adoption: 89, progress: 91, risk: 'green' },
  { id: 'CL-04', name: 'Sunrise Hospitality Group', short: 'Sunrise', initials: 'SH', industry: 'Hospitality', employees: 890, health: 44, adoption: 31, progress: 32, risk: 'red' },
  { id: 'CL-05', name: 'Quantum Manufacturing', short: 'Quantum', initials: 'QM', industry: 'Manufacturing', employees: 2100, health: 70, adoption: 22, progress: 11, risk: 'yellow' },
];

const rawTickets = [
  ['TKT-2841', 'Payroll run failed for July cycle — PF calculation mismatch on 214 employees', 'Critical', 'In Progress', 'Payroll', 'Bug', 'U-01', 'CL-01', 26, 8],
  ['TKT-2839', 'Biometric device not pushing attendance logs since Tuesday', 'High', 'Meeting Scheduled', 'Attendance', 'Integration', 'U-02', 'CL-01', 51, 24],
  ['TKT-2836', 'Leave balance carry-forward not reflecting for FY 2026-27', 'High', 'Waiting For Client', 'Leave', 'Configuration', 'U-03', 'CL-01', 73, 24],
  ['TKT-2834', 'Bulk employee import rejecting 214 rows — invalid UAN format', 'High', 'Testing', 'HRMS', 'Data Migration', 'U-05', 'CL-01', 96, 24],
  ['TKT-2822', 'KRA template not visible to reporting managers', 'High', 'Reopened', 'Performance', 'Bug', 'U-06', 'CL-01', 220, 24],
  ['TKT-2845', 'TDS computation showing old regime slab for opted-out employees', 'Critical', 'In Progress', 'Payroll', 'Bug', 'U-01', 'CL-02', 9, 8],
  ['TKT-2843', 'Geo-fencing radius too small for field sales staff', 'Medium', 'Assigned', 'Attendance', 'Configuration', 'U-02', 'CL-02', 18, 48],
  ['TKT-2840', 'Comp-off request not auto-approving as configured', 'Medium', 'In Progress', 'Leave', 'Bug', 'U-03', 'CL-02', 44, 48],
  ['TKT-2833', 'SSO login loop affecting warehouse supervisors', 'Critical', 'Resolved', 'HRMS', 'Integration', 'U-04', 'CL-02', 100, 8],
  ['TKT-2846', 'Offer letter template merge fields rendering blank', 'Medium', 'Open', 'Recruitment', 'Bug', null, 'CL-03', 4, 48],
  ['TKT-2844', 'Validate attendance history before migration cutover', 'High', 'Meeting Scheduled', 'Attendance', 'Data Migration', 'U-05', 'CL-04', 15, 24],
  ['TKT-2847', 'Recruitment career page branding update request', 'Low', 'Open', 'Recruitment', 'Feature Request', null, 'CL-05', 2, 72],
];

export const SUPPORT_TICKETS = rawTickets.map(([id, subject, priority, status, module, category, assignee, clientId, ageHours, slaHours]) => ({
  id, subject, priority, status, module, category, assignee, clientId, slaHours,
  createdAt: hoursAgo(ageHours), updatedAt: hoursAgo(Math.max(1, ageHours / 8)),
  sla: ['Resolved', 'Closed'].includes(status) ? 'met' : ageHours > slaHours ? 'breached' : ageHours > slaHours * .75 ? 'risk' : 'healthy',
}));

export const SUPPORT_MEETINGS = [
  { id: 'MTG-118', ticketId: 'TKT-2841', clientId: 'CL-01', title: 'Payroll PF Fix — Production Sign-off', date: hoursAhead(3), duration: 45, host: 'U-01', status: 'Scheduled', agenda: 'Validate the corrected PF variance and agree the production release window.' },
  { id: 'MTG-117', ticketId: 'TKT-2839', clientId: 'CL-01', title: 'Attendance Backfill — Andheri Warehouse', date: hoursAhead(26), duration: 30, host: 'U-02', status: 'Scheduled', agenda: 'Regularisation plan for 180 employees with missing logs.' },
  { id: 'MTG-116', ticketId: 'TKT-2844', clientId: 'CL-04', title: 'Attendance Migration — Cutover Dry Run', date: hoursAhead(48), duration: 60, host: 'U-05', status: 'Scheduled', agenda: 'History validation, reconciliation checkpoints and rollback plan.' },
  { id: 'MTG-115', ticketId: 'TKT-2836', clientId: 'CL-01', title: 'Leave Policy — FY Close Date Review', date: hoursAgo(48), duration: 30, host: 'U-03', status: 'Completed', agenda: 'Confirm financial-year end and accrual re-run window.' },
  { id: 'MTG-114', ticketId: 'TKT-2834', clientId: 'CL-01', title: 'Bulk Import — UAN Validation Workshop', date: hoursAgo(96), duration: 60, host: 'U-05', status: 'Completed', agenda: 'Review rejected rows and agree the cleansing approach.' },
  { id: 'MTG-113', ticketId: 'TKT-2833', clientId: 'CL-02', title: 'Azure AD SSO — Post-fix Verification', date: hoursAgo(144), duration: 30, host: 'U-04', status: 'Completed', agenda: 'Verify login for supervisors after the redirect URI fix.' },
];

export const supportClient = (id) => SUPPORT_CLIENTS.find((client) => client.id === id);
export const supportUser = (id) => SUPPORT_USERS[id];
