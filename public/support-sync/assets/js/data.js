/* SupportSync 360 — Seed Data
 * All data below is synthetic sandbox data. No production / real customer data.
 */
(function (global) {
  'use strict';

  const NOW = Date.now();
  const MIN = 60 * 1000, HOUR = 60 * MIN, DAY = 24 * HOUR;
  const ago = (ms) => new Date(NOW - ms).toISOString();
  const ahead = (ms) => new Date(NOW + ms).toISOString();

  /* ---------------------------------------------------------------- people */
  const USERS = [
    { id: 'U-01', name: 'Priya Menon',      role: 'support', title: 'Sr. Support Executive',   team: 'Payroll Pod',      email: 'priya.menon@superworks.io',   avatar: 'PM', color: '#0B57D0', load: 7,  capacity: 10 },
    { id: 'U-02', name: 'Arjun Nair',       role: 'support', title: 'Support Executive',       team: 'Attendance Pod',   email: 'arjun.nair@superworks.io',    avatar: 'AN', color: '#7C3AED', load: 9,  capacity: 10 },
    { id: 'U-03', name: 'Sneha Kulkarni',   role: 'support', title: 'Implementation Engineer', team: 'Onboarding Pod',   email: 'sneha.k@superworks.io',       avatar: 'SK', color: '#0891B2', load: 5,  capacity: 10 },
    { id: 'U-04', name: 'Rohan Desai',      role: 'support', title: 'Support Executive',       team: 'Core HRMS Pod',    email: 'rohan.desai@superworks.io',   avatar: 'RD', color: '#DB2777', load: 11, capacity: 10 },
    { id: 'U-05', name: 'Fatima Sheikh',    role: 'support', title: 'Sr. Implementation Eng.', team: 'Onboarding Pod',   email: 'fatima.s@superworks.io',      avatar: 'FS', color: '#EA580C', load: 6,  capacity: 10 },
    { id: 'U-06', name: 'Karan Malhotra',   role: 'support', title: 'Support Executive',       team: 'Core HRMS Pod',    email: 'karan.m@superworks.io',       avatar: 'KM', color: '#16A34A', load: 4,  capacity: 10 },
    { id: 'U-07', name: 'Nikhil Bhatt',     role: 'admin',   title: 'Implementation Manager',  team: 'Delivery',         email: 'nikhil.bhatt@superworks.io',  avatar: 'NB', color: '#0B57D0', load: 0,  capacity: 0 },
    { id: 'C-01', name: 'Meera Iyer',       role: 'client',  title: 'Head of HR',              team: 'Nexora Retail',    email: 'meera.iyer@nexoraretail.in',  avatar: 'MI', color: '#0B57D0', load: 0,  capacity: 0, clientId: 'CL-01' },
    { id: 'C-02', name: 'Vikram Shah',      role: 'client',  title: 'Payroll Manager',         team: 'Nexora Retail',    email: 'vikram.shah@nexoraretail.in', avatar: 'VS', color: '#64748B', load: 0,  capacity: 0, clientId: 'CL-01' },
    { id: 'C-03', name: 'Ananya Reddy',     role: 'client',  title: 'HR Operations Lead',      team: 'Vertex Logistics', email: 'ananya.r@vertexlog.com',      avatar: 'AR', color: '#64748B', load: 0,  capacity: 0, clientId: 'CL-02' }
  ];

  /* --------------------------------------------------------------- clients */
  const MODULE_NAMES = ['HRMS', 'Payroll', 'Attendance', 'Leave', 'Shift', 'Recruitment', 'Asset Management', 'Performance'];
  const STAGES = ['Requirement Collection', 'Configuration', 'Data Migration', 'Testing', 'Training', 'Go Live', 'Completed'];

  const CLIENTS = [
    {
      id: 'CL-01', name: 'Nexora Retail Pvt Ltd', short: 'Nexora', avatar: 'NR', industry: 'Retail · 1,240 employees',
      plan: 'Enterprise', csm: 'U-07', goLive: ahead(21 * DAY), onboardedAt: ago(64 * DAY),
      health: 78, csat: 4.4, adoption: 71, responseMins: 42, lastLogin: ago(2 * HOUR), risk: 'yellow',
      modules: [
        { name: 'HRMS',             progress: 100, owner: 'U-05', stage: 'Completed',              due: ago(30 * DAY),  risk: 'green'  },
        { name: 'Attendance',       progress: 92,  owner: 'U-02', stage: 'Training',               due: ahead(5 * DAY), risk: 'green'  },
        { name: 'Leave',            progress: 88,  owner: 'U-03', stage: 'Training',               due: ahead(6 * DAY), risk: 'green'  },
        { name: 'Payroll',          progress: 61,  owner: 'U-01', stage: 'Testing',                due: ahead(9 * DAY), risk: 'red'    },
        { name: 'Shift',            progress: 54,  owner: 'U-02', stage: 'Configuration',          due: ahead(12 * DAY),risk: 'yellow' },
        { name: 'Performance',      progress: 35,  owner: 'U-06', stage: 'Configuration',          due: ahead(18 * DAY),risk: 'yellow' },
        { name: 'Recruitment',      progress: 22,  owner: 'U-04', stage: 'Requirement Collection', due: ahead(24 * DAY),risk: 'green'  },
        { name: 'Asset Management', progress: 12,  owner: 'U-06', stage: 'Requirement Collection', due: ahead(30 * DAY),risk: 'green'  }
      ]
    },
    {
      id: 'CL-02', name: 'Vertex Logistics Ltd', short: 'Vertex', avatar: 'VL', industry: 'Logistics · 3,800 employees',
      plan: 'Enterprise', csm: 'U-07', goLive: ahead(48 * DAY), onboardedAt: ago(22 * DAY),
      health: 62, csat: 3.9, adoption: 48, responseMins: 76, lastLogin: ago(1 * DAY), risk: 'yellow',
      modules: MODULE_NAMES.map((n, i) => ({
        name: n, progress: [70, 55, 64, 40, 33, 15, 8, 5][i], owner: ['U-05','U-01','U-02','U-03','U-02','U-04','U-06','U-06'][i],
        stage: STAGES[Math.max(0, Math.min(5, Math.floor([70,55,64,40,33,15,8,5][i] / 18)))],
        due: ahead((6 + i * 5) * DAY), risk: i === 1 ? 'red' : i < 4 ? 'yellow' : 'green'
      }))
    },
    {
      id: 'CL-03', name: 'BlueOrbit Fintech', short: 'BlueOrbit', avatar: 'BO', industry: 'Fintech · 460 employees',
      plan: 'Growth', csm: 'U-07', goLive: ago(12 * DAY), onboardedAt: ago(120 * DAY),
      health: 91, csat: 4.8, adoption: 89, responseMins: 24, lastLogin: ago(35 * MIN), risk: 'green',
      modules: MODULE_NAMES.map((n, i) => ({
        name: n, progress: [100,100,100,100,96,88,74,66][i], owner: ['U-05','U-01','U-02','U-03','U-02','U-04','U-06','U-06'][i],
        stage: [100,100,100,100,96,88,74,66][i] === 100 ? 'Completed' : 'Go Live',
        due: ahead((3 + i * 4) * DAY), risk: 'green'
      }))
    },
    {
      id: 'CL-04', name: 'Sunrise Hospitality Group', short: 'Sunrise', avatar: 'SH', industry: 'Hospitality · 890 employees',
      plan: 'Growth', csm: 'U-07', goLive: ahead(9 * DAY), onboardedAt: ago(75 * DAY),
      health: 44, csat: 3.2, adoption: 31, responseMins: 128, lastLogin: ago(6 * DAY), risk: 'red',
      modules: MODULE_NAMES.map((n, i) => ({
        name: n, progress: [82,38,45,60,20,10,4,0][i], owner: ['U-05','U-01','U-02','U-03','U-02','U-04','U-06','U-06'][i],
        stage: STAGES[Math.max(0, Math.min(5, Math.floor([82,38,45,60,20,10,4,0][i] / 18)))],
        due: ahead((2 + i * 3) * DAY), risk: i < 3 ? 'red' : 'yellow'
      }))
    },
    {
      id: 'CL-05', name: 'Quantum Manufacturing', short: 'Quantum', avatar: 'QM', industry: 'Manufacturing · 2,100 employees',
      plan: 'Enterprise', csm: 'U-07', goLive: ahead(66 * DAY), onboardedAt: ago(8 * DAY),
      health: 70, csat: 4.1, adoption: 22, responseMins: 55, lastLogin: ago(4 * HOUR), risk: 'yellow',
      modules: MODULE_NAMES.map((n, i) => ({
        name: n, progress: [45,10,18,12,6,0,0,0][i], owner: ['U-05','U-01','U-02','U-03','U-02','U-04','U-06','U-06'][i],
        stage: STAGES[Math.max(0, Math.min(5, Math.floor([45,10,18,12,6,0,0,0][i] / 18)))],
        due: ahead((10 + i * 6) * DAY), risk: 'green'
      }))
    }
  ];

  /* --------------------------------------------------------------- tickets */
  // [id, subject, priority, status, module, category, assignee, clientId, createdAgoH, updatedAgoH, slaHrs, reporter]
  const T = [
    ['TKT-2841', 'Payroll run failed for July cycle — PF calculation mismatch on 214 employees', 'Critical', 'In Progress', 'Payroll', 'Bug', 'U-01', 'CL-01', 26, 0.4, 8, 'C-02'],
    ['TKT-2839', 'Biometric device at Andheri warehouse not pushing attendance logs since Tuesday', 'High', 'Meeting Scheduled', 'Attendance', 'Integration', 'U-02', 'CL-01', 51, 3, 24, 'C-01'],
    ['TKT-2836', 'Leave balance carry-forward not reflecting for FY 2026-27', 'High', 'Waiting For Client', 'Leave', 'Configuration', 'U-03', 'CL-01', 73, 19, 24, 'C-01'],
    ['TKT-2834', 'Bulk employee import rejecting 214 rows — "invalid UAN format"', 'High', 'Testing', 'HRMS', 'Data Migration', 'U-05', 'CL-01', 96, 6, 24, 'C-01'],
    ['TKT-2830', 'Night shift allowance rule not applying for 4-shift rotation', 'Medium', 'Assigned', 'Shift', 'Configuration', 'U-02', 'CL-01', 121, 14, 48, 'C-02'],
    ['TKT-2827', 'Salary slip PDF not showing updated company logo', 'Low', 'Resolved', 'Payroll', 'Cosmetic', 'U-01', 'CL-01', 168, 41, 72, 'C-02'],
    ['TKT-2822', 'Appraisal cycle 2026 — KRA template not visible to reporting managers', 'High', 'Reopened', 'Performance', 'Bug', 'U-06', 'CL-01', 220, 8, 24, 'C-01'],
    ['TKT-2819', 'Asset handover form needs a two-step approval flow', 'Medium', 'Open', 'Asset Management', 'Feature Request', null, 'CL-01', 12, 12, 48, 'C-01'],
    ['TKT-2845', 'TDS computation showing old regime slab for opted-out employees', 'Critical', 'In Progress', 'Payroll', 'Bug', 'U-01', 'CL-02', 9, 1, 8, 'C-03'],
    ['TKT-2843', 'Geo-fencing radius of 100m too small for field sales staff', 'Medium', 'Assigned', 'Attendance', 'Configuration', 'U-02', 'CL-02', 18, 5, 48, 'C-03'],
    ['TKT-2840', 'Comp-off request not auto-approving as per configured policy', 'Medium', 'In Progress', 'Leave', 'Bug', 'U-03', 'CL-02', 44, 2, 48, 'C-03'],
    ['TKT-2833', 'SSO (Azure AD) login loop affecting 40 warehouse supervisors', 'Critical', 'Resolved', 'HRMS', 'Integration', 'U-04', 'CL-02', 100, 30, 8, 'C-03'],
    ['TKT-2846', 'Offer letter template merge fields rendering blank', 'Medium', 'Open', 'Recruitment', 'Bug', null, 'CL-03', 4, 4, 48, 'C-01'],
    ['TKT-2838', 'Asset depreciation report export times out beyond 5,000 rows', 'Low', 'Waiting For Client', 'Asset Management', 'Performance', 'U-06', 'CL-03', 60, 22, 72, 'C-01'],
    ['TKT-2829', '360° feedback anonymity setting — clarification needed', 'Low', 'Closed', 'Performance', 'Query', 'U-06', 'CL-03', 190, 96, 72, 'C-01'],
    ['TKT-2844', 'Data migration — validate 3 years of attendance history before cutover', 'High', 'Meeting Scheduled', 'Attendance', 'Data Migration', 'U-05', 'CL-04', 15, 2, 24, 'C-01'],
    ['TKT-2842', 'Weekly-off rotation breaks for employees on 6-day roster', 'Medium', 'In Progress', 'Shift', 'Bug', 'U-02', 'CL-04', 30, 7, 48, 'C-01'],
    ['TKT-2847', 'Recruitment career page — branding and colour update request', 'Low', 'Open', 'Recruitment', 'Feature Request', null, 'CL-05', 2, 2, 72, 'C-01'],
    ['TKT-2835', 'Attendance regularisation request stuck in "pending" for 3 days', 'High', 'Assigned', 'Attendance', 'Bug', 'U-04', 'CL-05', 80, 11, 24, 'C-01'],
    ['TKT-2825', 'Statutory report — PT slab for Gujarat not updated', 'Medium', 'Closed', 'Payroll', 'Compliance', 'U-01', 'CL-05', 210, 120, 48, 'C-02']
  ];

  const CONVO = {
    'TKT-2841': [
      ['client', 'C-02', 26, 'We ran the July payroll draft this morning and 214 employees show a PF mismatch of ₹1,800 exactly. Attaching the variance sheet. This is blocking our 5th-of-month disbursement.'],
      ['support', 'U-01', 25.2, 'Thanks Vikram — I can reproduce it on your sandbox. The ₹1,800 delta maps to the ₹15,000 wage-ceiling cap not being applied after the June structure revision. Raising to engineering now.'],
      ['internal', 'U-01', 25, 'Root cause looks like the PF ceiling flag reset during the 24 June salary-structure bulk update. Checking if other clients on the same release are affected.'],
      ['support', 'U-01', 6, 'Fix is ready in your sandbox. I have re-run the July draft for the 214 employees — variance is now ₹0. Can you validate before we push to production?'],
      ['client', 'C-02', 4.5, 'Validated 40 sample records, all matching. Please schedule a call before the production push so finance can sign off.']
    ],
    'TKT-2839': [
      ['client', 'C-01', 51, 'The biometric device at our Andheri warehouse stopped pushing logs on Tuesday evening. 180 employees are showing absent.'],
      ['support', 'U-02', 50, 'Checking the device heartbeat. Last successful sync was Tue 18:42. The device is reachable but the API token looks expired.'],
      ['support', 'U-02', 48, 'Rotated the token and pushed the config. Please power-cycle the device once and confirm.'],
      ['client', 'C-01', 26, 'Done — logs are flowing again from today. But Tuesday–Thursday attendance is still missing for those 180 people.'],
      ['support', 'U-02', 24, 'Understood. I will backfill from the device buffer. Scheduling a 30-min call to walk through the regularisation so no one loses a day.']
    ],
    'TKT-2836': [
      ['client', 'C-01', 73, 'Carry-forward leave balances are showing 0 for FY 2026-27. Employees are complaining.'],
      ['support', 'U-03', 70, 'The carry-forward job runs on the financial-year close date configured in Leave settings. Yours is set to 31-Dec instead of 31-Mar. Can you confirm your FY closes in March?'],
      ['internal', 'U-03', 69, 'If they confirm March, we need to re-run the accrual job for all 1,240 employees. ~20 min job, best done off-hours.'],
      ['support', 'U-03', 19, 'Waiting on your confirmation of the financial-year end date so I can re-run the accrual job tonight.']
    ],
    'TKT-2845': [
      ['client', 'C-03', 9, 'Employees who opted out of the new tax regime are still being computed on new-regime slabs. 300+ people affected in this cycle.'],
      ['support', 'U-01', 8, 'Confirmed — the regime election flag is not being read for employees who changed their choice after 1 April. Escalating as P1.'],
      ['internal', 'U-01', 7.5, 'Same root cause family as TKT-2841. Both trace to the June structure-revision job. Flagging to engineering as a single fix.']
    ],
    'TKT-2822': [
      ['client', 'C-01', 220, 'Managers cannot see the KRA template for the 2026 appraisal cycle.'],
      ['support', 'U-06', 216, 'The template was in Draft. Published it — please check.'],
      ['client', 'C-01', 200, 'Working now, thanks.'],
      ['client', 'C-01', 9, 'Reopening — it broke again after you enabled the Performance module for the second business unit. Same symptom.'],
      ['support', 'U-06', 8, 'Reopened and investigating. Looks like template visibility is scoped per business unit and the new BU did not inherit it.']
    ]
  };

  const MEETINGS = [
    { id: 'MTG-118', ticketId: 'TKT-2841', clientId: 'CL-01', title: 'Payroll PF Fix — Production Push Sign-off', date: ahead(3 * HOUR), duration: 45, link: 'https://meet.google.com/xkq-rvzp-nla', agenda: 'Walk finance through the corrected PF variance report and agree the production push window.', host: 'U-01', participants: ['U-01', 'U-07', 'C-02', 'C-01'], status: 'Scheduled', notes: '', recording: '', actionItems: [], nextFollowUp: '', reminder: '15 min before' },
    { id: 'MTG-117', ticketId: 'TKT-2839', clientId: 'CL-01', title: 'Attendance Backfill — Andheri Warehouse', date: ahead(1 * DAY + 2 * HOUR), duration: 30, link: 'https://meet.google.com/dfp-mkjs-qtu', agenda: 'Regularisation plan for 180 employees, Tue–Thu.', host: 'U-02', participants: ['U-02', 'C-01'], status: 'Scheduled', notes: '', recording: '', actionItems: [], nextFollowUp: '', reminder: '30 min before' },
    { id: 'MTG-116', ticketId: 'TKT-2844', clientId: 'CL-04', title: 'Attendance History Migration — Cutover Dry Run', date: ahead(2 * DAY), duration: 60, link: 'https://meet.google.com/trn-gqwa-vbz', agenda: '3-year history validation, reconciliation checkpoints, rollback plan.', host: 'U-05', participants: ['U-05', 'U-07', 'C-01'], status: 'Scheduled', notes: '', recording: '', actionItems: [], nextFollowUp: '', reminder: '1 hour before' },
    { id: 'MTG-115', ticketId: 'TKT-2836', clientId: 'CL-01', title: 'Leave Policy — FY Close Date Review', date: ago(2 * DAY), duration: 30, link: 'https://meet.google.com/wsa-lqmn-bcd', agenda: 'Confirm financial-year end and accrual re-run window.', host: 'U-03', participants: ['U-03', 'C-01'], status: 'Completed', recording: 'https://drive.google.com/rec/leave-fy-review', notes: 'Client confirmed FY closes 31-March. Accrual job to be re-run in the 01:00–02:00 IST window. HR will notify employees the morning after.', actionItems: [{ text: 'Re-run accrual job for 1,240 employees', owner: 'U-03', done: false }, { text: 'Send employee comms draft to HR', owner: 'C-01', done: true }], nextFollowUp: ahead(1 * DAY), reminder: '15 min before' },
    { id: 'MTG-114', ticketId: 'TKT-2834', clientId: 'CL-01', title: 'Bulk Import — UAN Validation Workshop', date: ago(4 * DAY), duration: 60, link: 'https://meet.google.com/plm-zxcv-ghj', agenda: 'Review the 214 rejected rows and agree a cleansing approach.', host: 'U-05', participants: ['U-05', 'U-03', 'C-01', 'C-02'], status: 'Completed', recording: 'https://drive.google.com/rec/uan-workshop', notes: '198 of 214 rows had UANs with trailing spaces from the legacy export. 16 employees genuinely have no UAN yet. Agreed to auto-trim on import and park the 16 as exceptions.', actionItems: [{ text: 'Ship auto-trim on UAN import field', owner: 'U-05', done: true }, { text: 'Share exception list of 16 employees with HR', owner: 'U-05', done: true }, { text: 'HR to collect pending UANs', owner: 'C-01', done: false }], nextFollowUp: ago(1 * DAY), reminder: '30 min before' },
    { id: 'MTG-113', ticketId: 'TKT-2833', clientId: 'CL-02', title: 'Azure AD SSO — Post-fix Verification', date: ago(6 * DAY), duration: 30, link: 'https://meet.google.com/nbv-cxza-poi', agenda: 'Verify SSO for 40 supervisors after redirect-URI fix.', host: 'U-04', participants: ['U-04', 'C-03'], status: 'Completed', recording: '', notes: 'All 40 supervisors logged in successfully. Root cause was a missing reply URL in the Azure app registration after the tenant migration.', actionItems: [{ text: 'Document reply-URL requirement in KB', owner: 'U-04', done: true }], nextFollowUp: '', reminder: '15 min before' },
    { id: 'MTG-112', ticketId: 'TKT-2830', clientId: 'CL-01', title: 'Shift Rotation Rules — Requirement Walkthrough', date: ago(8 * DAY), duration: 45, link: 'https://meet.google.com/qaz-wsxe-dcv', agenda: '4-shift pattern, night allowance slabs, weekly-off logic.', host: 'U-02', participants: ['U-02', 'U-05', 'C-02'], status: 'Cancelled', recording: '', notes: 'Cancelled by client — key stakeholder on leave. Rescheduled offline.', actionItems: [], nextFollowUp: ago(3 * DAY), reminder: '30 min before' },
    { id: 'MTG-111', ticketId: 'TKT-2842', clientId: 'CL-04', title: 'Weekly-off Rotation Debug Session', date: ago(11 * DAY), duration: 30, link: 'https://meet.google.com/lkj-hgfd-sap', agenda: 'Reproduce the 6-day roster break with live data.', host: 'U-02', participants: ['U-02', 'C-01'], status: 'Missed', recording: '', notes: 'No attendees joined from client side.', actionItems: [], nextFollowUp: ago(9 * DAY), reminder: '15 min before' },
    { id: 'MTG-110', ticketId: null, clientId: 'CL-01', title: 'Weekly Implementation Steering Call', date: ahead(4 * DAY), duration: 60, link: 'https://meet.google.com/uio-jklm-nbv', agenda: 'Module-wise progress, risks, go-live readiness for 8 modules.', host: 'U-07', participants: ['U-07', 'U-01', 'U-05', 'C-01', 'C-02'], status: 'Scheduled', notes: '', recording: '', actionItems: [], nextFollowUp: '', reminder: '1 hour before' }
  ];

  const KB = [
    { id: 'KB-101', title: 'Why does my PF show a ₹1,800 variance?', module: 'Payroll',   views: 1284, updated: ago(3 * DAY),  body: 'A flat ₹1,800 variance almost always means the ₹15,000 statutory wage ceiling is not being applied. Check Payroll → Statutory → PF → "Apply wage ceiling". After a bulk salary-structure revision this flag can reset — re-apply it and re-run the draft.' },
    { id: 'KB-102', title: 'Connecting a biometric device to Superworks', module: 'Attendance', views: 2140, updated: ago(9 * DAY), body: 'Register the device serial under Attendance → Devices, generate an API token (valid 90 days), and set the push URL. Tokens must be rotated before expiry or logs will silently queue on the device buffer.' },
    { id: 'KB-103', title: 'Configuring financial-year close for leave accrual', module: 'Leave', views: 876, updated: ago(15 * DAY), body: 'Leave carry-forward runs against the FY close date in Leave → Policy → Financial Year. Indian entities usually close 31-March. Changing this date does not retro-run accrual — raise a ticket for a manual re-run.' },
    { id: 'KB-104', title: 'Bulk employee import — field format reference', module: 'HRMS', views: 3391, updated: ago(2 * DAY), body: 'UAN must be exactly 12 digits with no spaces. PAN must be 10 characters, 5 letters + 4 digits + 1 letter. Dates must be DD-MM-YYYY. The importer now auto-trims whitespace on UAN and PAN.' },
    { id: 'KB-105', title: 'Setting up Azure AD single sign-on', module: 'HRMS', views: 1567, updated: ago(6 * DAY), body: 'Register Superworks as an Enterprise Application, add the reply URL https://app.superworks.io/sso/callback, and map the email claim. After a tenant migration the reply URL must be re-added or users hit a redirect loop.' },
    { id: 'KB-106', title: 'Night shift allowance and 4-shift rotation', module: 'Shift', views: 654, updated: ago(20 * DAY), body: 'Allowance slabs are evaluated per shift template, not per employee. For a 4-shift rotation create four templates and attach the allowance rule to the night template only.' },
    { id: 'KB-107', title: 'New vs old tax regime — how election is applied', module: 'Payroll', views: 2903, updated: ago(1 * DAY), body: 'The regime election is locked at the start of the financial year. Changes made after 1 April apply from the next cycle unless the payroll admin force-recomputes. Employees can view their election under Profile → Tax.' },
    { id: 'KB-108', title: 'Publishing a KRA template for an appraisal cycle', module: 'Performance', views: 432, updated: ago(4 * DAY), body: 'Templates are scoped per business unit. When a new BU is enabled, existing templates are not inherited — clone and publish the template into the new BU.' },
    { id: 'KB-109', title: 'Go-live readiness checklist', module: 'HRMS', views: 1980, updated: ago(7 * DAY), body: '1) Employee master reconciled  2) Attendance history migrated and validated  3) Two parallel payroll runs matched  4) Leave balances signed off  5) Admin + manager training complete  6) Support escalation matrix shared.' },
    { id: 'KB-110', title: 'Asset handover and approval workflows', module: 'Asset Management', views: 289, updated: ago(28 * DAY), body: 'Asset handover supports single-step approval out of the box. Multi-step approval is configurable under Asset → Workflow → Approval Chain (Enterprise plan).' }
  ];

  const DOWNLOADS = [
    { name: 'Implementation Plan — Nexora Retail (v4.2).pdf', size: '2.4 MB', type: 'pdf', updated: ago(2 * DAY), cat: 'Implementation' },
    { name: 'Employee Master Import Template.xlsx',            size: '84 KB',  type: 'xlsx', updated: ago(9 * DAY), cat: 'Templates' },
    { name: 'July 2026 Payroll Variance Report.xlsx',          size: '1.1 MB', type: 'xlsx', updated: ago(4 * HOUR), cat: 'Reports' },
    { name: 'Attendance Device Setup Guide.pdf',               size: '760 KB', type: 'pdf', updated: ago(14 * DAY), cat: 'Guides' },
    { name: 'Superworks Admin Training Deck.pptx',             size: '8.9 MB', type: 'pptx', updated: ago(6 * DAY), cat: 'Training' },
    { name: 'UAN Exception List — 16 employees.csv',           size: '4 KB',   type: 'csv', updated: ago(4 * DAY), cat: 'Data Migration' },
    { name: 'Go-Live Readiness Checklist.pdf',                 size: '320 KB', type: 'pdf', updated: ago(7 * DAY), cat: 'Implementation' },
    { name: 'SLA & Escalation Matrix.pdf',                     size: '210 KB', type: 'pdf', updated: ago(30 * DAY), cat: 'Contracts' }
  ];

  const SLA_POLICIES = [
    { priority: 'Critical', firstResponse: '15 min', resolution: '8 hrs',  escalation: 'Implementation Manager @ 4 hrs', hours: '24×7' },
    { priority: 'High',     firstResponse: '1 hr',   resolution: '24 hrs', escalation: 'Team Lead @ 12 hrs',            hours: '24×5' },
    { priority: 'Medium',   firstResponse: '4 hrs',  resolution: '48 hrs', escalation: 'Team Lead @ 36 hrs',            hours: 'Business hrs' },
    { priority: 'Low',      firstResponse: '8 hrs',  resolution: '72 hrs', escalation: 'None',                          hours: 'Business hrs' }
  ];

  const CATEGORIES = ['Bug', 'Configuration', 'Integration', 'Data Migration', 'Feature Request', 'Query', 'Compliance', 'Performance', 'Cosmetic'];
  const TEAMS = [
    { name: 'Payroll Pod',    lead: 'U-01', members: ['U-01'],               scope: 'Payroll, Statutory, Compliance', open: 6 },
    { name: 'Attendance Pod', lead: 'U-02', members: ['U-02'],               scope: 'Attendance, Shift, Leave',        open: 7 },
    { name: 'Core HRMS Pod',  lead: 'U-04', members: ['U-04', 'U-06'],       scope: 'HRMS, Performance, Assets',       open: 5 },
    { name: 'Onboarding Pod', lead: 'U-05', members: ['U-05', 'U-03'],       scope: 'Implementation, Data Migration',  open: 4 }
  ];

  const AUDIT = [
    { ts: ago(20 * MIN), actor: 'U-07', action: 'Updated SLA policy', target: 'Critical → resolution 8 hrs', ip: '103.21.58.14' },
    { ts: ago(2 * HOUR), actor: 'U-01', action: 'Changed ticket status', target: 'TKT-2841 · In Progress', ip: '103.21.58.09' },
    { ts: ago(5 * HOUR), actor: 'U-07', action: 'Added user', target: 'Karan Malhotra · Support Executive', ip: '103.21.58.14' },
    { ts: ago(1 * DAY),  actor: 'C-01', action: 'Client login', target: 'Nexora Retail portal', ip: '49.36.182.77' },
    { ts: ago(1 * DAY),  actor: 'U-07', action: 'Published KB article', target: 'KB-107 · Tax regime election', ip: '103.21.58.14' },
    { ts: ago(2 * DAY),  actor: 'U-04', action: 'Bulk reassigned tickets', target: '4 tickets → Karan Malhotra', ip: '103.21.58.31' },
    { ts: ago(3 * DAY),  actor: 'U-07', action: 'Role permission changed', target: 'Support Executive · can_close_ticket = true', ip: '103.21.58.14' }
  ];

  // 14-day trend series used by the dashboard charts
  const TRENDS = {
    ticketsCreated:  [9, 12, 7, 14, 11, 5, 3, 16, 13, 10, 15, 12, 18, 14],
    ticketsResolved: [7, 10, 9, 11, 12, 4, 5, 12, 14, 9,  13, 15, 12, 16],
    meetings:        [3, 5, 2, 6, 4, 0, 1, 7, 5, 4, 6, 3, 8, 5],
    resolutionHrs:   [22, 19, 25, 18, 16, 20, 24, 15, 14, 17, 13, 12, 14, 11],
    syncSuccess:     [99.1, 98.7, 99.4, 99.8, 99.2, 100, 99.9, 98.9, 99.5, 99.7, 99.3, 99.8, 99.6, 99.7]
  };

  global.SEED = {
    NOW, MIN, HOUR, DAY, ago, ahead,
    USERS, CLIENTS, TICKETS_RAW: T, CONVO, MEETINGS, KB, DOWNLOADS,
    SLA_POLICIES, CATEGORIES, TEAMS, AUDIT, TRENDS, MODULE_NAMES, STAGES
  };
})(window);
