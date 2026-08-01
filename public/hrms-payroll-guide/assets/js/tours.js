/* ==========================================================================
   tours.js — walkthrough content. One tour per module (29 total) plus a
   curated cross-product "full tour".

   step = {
     el   : data-tour key  |  raw CSS selector (starts with . # or [)
     nav  : nav item id (highlights the sidebar entry)
     tab  : switch to this subnav tab before showing the step
     goto : {mod, tab} — jump to another module before showing the step
     title, text, tips[], chip, side: 'top'|'bottom'|'left'|'right'|'center'
   }
   ========================================================================== */
(function (w) {
  'use strict';

  const T = {

  /* =====================================================  HRMS · DASHBOARD */
  dashboard:{ name:'Dashboard', icon:'grid', product:'hrms',
    desc:'Your daily cockpit — hours, punches, calendar and team view',
    steps:[
      { nav:'dashboard', chip:'Step into the module', side:'right',
        title:'This is your Dashboard',
        text:'Everything that matters <b>today</b> lives here. Four tabs sit at the top: <code>Overview</code> for you, <code>Dashboard</code> for your team, plus focused <code>Attendance</code> and <code>Leave</code> views.',
        tips:['The blue bar on the left of an icon means you are inside that module',
              'Icons stay collapsed to keep the workspace wide — hover to read a label'] },

      { el:'hours', tab:'overview', chip:'Hours at a glance',
        title:'Five numbers that define your month',
        text:'Expected hours are what your shift owes, <b>Actual</b> is what you have clocked, and <b>Remaining</b> is the gap. Early-out and Overtime are computed from your shift rules, not manually.',
        tips:['<b>187 H</b> expected = your monthly shift target',
              'Actual stays 00 H until your first clock-out of the day is recorded',
              'Overtime only accrues after the shift end time, if OT is enabled for you'] },

      { el:'timelogs', chip:'Punch quality',
        title:'My Timelogs — spot broken punches',
        text:'Each bar is one day split into <b>Before break</b>, <b>Break</b> and <b>After break</b>. A <b>red</b> bar means a punch is missing — the day will not count towards payroll until it is fixed.',
        tips:['Red bar today → raise an Attendance Request from Inbox',
              'Hover any bar to read the exact segment duration'] },

      { el:'calendar', chip:'Month view',
        title:'Attendance Calendar',
        text:'A coloured dot under a date is a signal: blue for a present day, sky for a holiday, red for something needing attention. Today is highlighted in solid blue.',
        tips:['Click a date to open that day\'s punches and work logs',
              'The <i>?</i> icon opens the colour legend'] },

      { el:'myatt', chip:'Your scorecard',
        title:'My Attendance counters',
        text:'Present, Absent, Late In, Early Out and Penalty for the running month. <b>Penalty</b> is the one to watch — repeated late-ins can convert into a leave deduction under your policy.',
        tips:['These counters reset on the 1st of each month'] },

      { el:'timing', chip:'Clock control',
        title:'My Timing — the live clock',
        text:'Current Time counts your session since clock-in; Break Time accumulates every break you take. This is the single source of truth for your day.',
        tips:['<b>BREAK</b> pauses productive time but keeps the day open',
              '<b>CLOCK OUT</b> closes the day — reopening needs an approval'] },

      { el:'upholi', chip:'Plan ahead',
        title:'Upcoming Holiday',
        text:'The next two company holidays, straight from your location\'s holiday calendar. Use these to plan leave around long weekends.',
        tips:['Full list lives under <b>My Holidays</b>'] },

      { el:'teamstats', tab:'team', chip:'Team lens',
        title:'The Dashboard tab is your team view',
        text:'Headcount, who is present, who is on leave and who is missing — a manager-level read of the same day.',
        tips:['Present Today updates as punches come in',
              'Absent / Missing includes people with an open punch'] },

      { el:'attmetrics', tab:'att', chip:'Attendance tab',
        title:'Deeper attendance analytics',
        text:'The same metrics strip you see in the Attendance module, plus a punctuality score and break-utilisation trend so you can see habits, not just totals.',
        tips:['Time Difference = tracked task hours vs clocked hours'] },

      { el:'lvcards', tab:'lv', chip:'Leave tab',
        title:'Leave balances without leaving the dashboard',
        text:'Every leave bucket with its balance and booked count. <b>Apply Leave</b> on any card opens the request form pre-filled with that type.',
        tips:['Balance is what remains; Booked is what is already consumed',
              'Comp-Off usually expires — check its validity before planning'] }
    ]},

  /* =====================================================  HRMS · PROFILE */
  profile:{ name:'My Profile', icon:'user', product:'hrms',
    desc:'Personal, job, bank and statutory details',
    steps:[
      { nav:'profile', chip:'Module', side:'right',
        title:'My Profile is your master record',
        text:'Everything payroll, compliance and HR reads about you starts here. Wrong data here means a wrong salary slip later.',
        tips:['Fields marked <b>*</b> are mandatory and often locked after approval'] },

      { el:'profstrip', chip:'Identity strip',
        title:'Your summary bar',
        text:'Work email, phone, tenure, joining date, reporting manager, team size and location — the seven facts colleagues look up most.',
        tips:['<b>3 Year 7 Months 14 Days</b> — tenure is calculated live from your joining date',
              'The <b>+6</b> chip means six peers share your reporting manager'] },

      { el:'profnav', chip:'Navigation', side:'right',
        title:'Section rail',
        text:'Profile is split into groups: <b>Personal</b>, Emergency Contact, Org Structure, Job, Bank Information, Settings and Signature. Personal is expanded by default with eight sub-sections.',
        tips:['<b>Bank Information</b> drives your salary credit — verify IFSC carefully',
              '<b>Signature</b> is used on generated letters and slips'] },

      { el:'basicinfo', chip:'Core fields',
        title:'Basic Info',
        text:'Legal name, employee ID, date of birth, gender, marital status and blood group. <b>Display Name</b> is what your teammates see across the product.',
        tips:['Company and Legal Entity are locked — HR controls those',
              'Date of Birth feeds birthday celebrations in Social',
              'Employee ID is the key used across HRMS and Payroll'] },

      { el:'langsec', chip:'Repeatable blocks',
        title:'Known Language',
        text:'Some blocks accept multiple rows. <b>Add New</b> appends a language with read / write / speak proficiency — the same pattern repeats in Education and Previous Employer.',
        tips:['Rows save individually, so you can add one and come back later'] },

      { el:'contract', chip:'Contract labour',
        title:'Contractor &amp; Work Order',
        text:'Only relevant if you are engaged through a contractor. Filling these links your attendance to the contractor\'s work order for compliance reporting.',
        tips:['Leave blank if you are on direct company payroll'] },

      { el:'profsave', chip:'Finish', side:'top',
        title:'Save sends changes for approval',
        text:'Edits to sensitive fields raise an approval request instead of writing directly — you will see the status land in <b>Inbox</b>.',
        tips:['Reset restores the last saved values, not the original ones'] }
    ]},

  /* =======================================================  HRMS · INBOX */
  inbox:{ name:'Inbox', icon:'mail', product:'hrms',
    desc:'Every approval and request in one queue',
    steps:[
      { nav:'inbox', chip:'Module', side:'right',
        title:'Inbox is your approval queue',
        text:'Attendance regularisations, leave requests, comp-off, expenses, resignations — anything waiting on you or on someone else for you.',
        tips:['The number badge on the icon counts items needing your action'] },

      { el:'inboxtypes', chip:'Request types', side:'right',
        title:'Filter by request type',
        text:'The left rail splits the queue by type. <b>Attendance Request</b> is selected — that is where you fix a missing punch or a wrong clock-out.',
        tips:['Counts next to each type are live',
              'Types you cannot approve are hidden automatically'] },

      { el:'inboxlist', chip:'The queue',
        title:'Select, search, filter',
        text:'<b>Select All</b> plus the checkbox column lets you approve or reject in bulk. Filter narrows by date range, requester or status.',
        tips:['Bulk approve is the fastest way to clear a month-end backlog',
              'Search matches requester name and reason text'] },

      { el:'inboxdetail', chip:'Review pane',
        title:'The detail pane',
        text:'Pick a request and its full context opens here — original punch, requested change, reason and attachments — with Approve / Reject and a mandatory note on rejection.',
        tips:['Every decision is logged with your name and a timestamp'] }
    ]},

  /* ====================================================  HRMS · EMPLOYEE */
  employee:{ name:'Employee', icon:'users', product:'hrms',
    desc:'Directory, org tree, probation, agreements, exits',
    steps:[
      { nav:'employee', chip:'Module', side:'right',
        title:'The Employee module',
        text:'Seven views behind one icon: Directory, Organization Tree, Employee List, Add Employee Request, Internship / Probation, Agreement List and Resignation requests.',
        tips:['Directory is card-based and built for browsing',
              'Employee List is table-based and built for exporting'] },

      { el:'empbar', tab:'dir', chip:'Find anyone',
        title:'96 employees, six filters',
        text:'Stack filters — Department, Job Title, Location, Sub Location and Category — then sort by Name. The layout toggle on the right switches card view to compact rows.',
        tips:['Filters combine with AND, so start broad then narrow',
              'The <i>i</i> badge shows how the headcount is counted'] },

      { el:'empgroup', chip:'Cards',
        title:'Alphabetical groups',
        text:'People are grouped by first letter. Each card carries work email, phone, previous experience, location and department, with an employment-type chip.',
        tips:['Click a card to open that person\'s full profile',
              'A dash means the field is empty or hidden by permission'] },

      { el:'orgtree', tab:'tree', chip:'Hierarchy',
        title:'Organization Tree',
        text:'Reporting lines from the top down. Useful for finding the right approver when your manager is unavailable.',
        tips:['Your own node is marked so you can locate yourself fast'] },

      { el:'emplist', tab:'list', chip:'Table view',
        title:'Employee List',
        text:'The same people as a table — ID, job title, department, location, joining date and status — ready to filter and export to Excel.',
        tips:['Use this view for audits and headcount reports'] },

      { el:'problist', tab:'prob', chip:'Confirmations',
        title:'Internship / Probation',
        text:'Everyone still inside a probation or internship window, with days remaining and review status, so confirmations never slip past their date.',
        tips:['The bar fills as the probation period elapses',
              'Schedule the review before the window closes'] },

      { el:'agrlist', tab:'agr', chip:'Documents',
        title:'Agreement List',
        text:'Employment agreement, NDA, policy addendums — signed dates and validity in one place, downloadable as PDF.',
        tips:['Agreements with a Valid Till date need renewal tracking'] },

      { el:'resignreq', tab:'resign', chip:'Exits',
        title:'Resignation / Revoke Requests',
        text:'Raise or track a resignation, and revoke one before approval. Approval triggers the exit checklist — clearance, assets and full-and-final.',
        tips:['Notice period is computed from your job settings',
              'Revoke is only possible while the request is still pending'] }
    ]},

  /* ==================================================  HRMS · ATTENDANCE */
  attendance:{ name:'Attendance', icon:'calCheck', product:'hrms',
    desc:'Daily punches, shifts and work-log status report',
    steps:[
      { nav:'attendance', chip:'Module', side:'right',
        title:'Attendance module',
        text:'Two views: <b>My Attendance</b> is the punch record; <b>My Status Report</b> is the task-level work log behind those punches.',
        tips:['Payroll reads My Attendance — so this is the record that pays you'] },

      { el:'attbar', tab:'mine', chip:'Scope the view',
        title:'Person and date range first',
        text:'Change the employee (if you have rights), then the date range — it defaults to the current week. The download icon exports exactly what is on screen; <b>+</b> adds a manual entry request.',
        tips:['Manual entries always need approval, they never post directly',
              'Export respects your current filters'] },

      { el:'attmetrics', chip:'The metrics strip',
        title:'Fourteen counters, one row',
        text:'Scroll this strip sideways. The four that decide your salary are <b>Payroll Present Days</b>, <b>Absent</b>, <b>On Leave</b> and <b>Missing Out</b>.',
        tips:['<b>Time Difference</b> = clocked hours vs task-tracked hours — keep it small',
              '<b>Working Hours Without OT</b> strips overtime so you see base effort',
              '<b>Shift Not Start</b> means the shift was never opened that day'] },

      { el:'atttable', chip:'Day rows',
        title:'The daily punch table',
        text:'One row per day: day status (FD / HD / WK), attendance status, clock in/out with the source device, break hours, productive hours and extra time. <b>•••</b> opens actions like regularise or view logs.',
        tips:['<b>FD</b> full day · <b>HD</b> half day · <b>WK</b> weekend',
              'A monitor icon next to a punch means it came from the web app',
              'Red <b>!</b> = an open or missing punch that blocks payroll'] },

      { el:'statusbar', tab:'status', chip:'Work logs',
        title:'My Status Report',
        text:'This is where hours meet output. <b>Summary</b> collapses to totals; <b>Add Work Log</b> records time against a task, project, section and activity type.',
        tips:['Log time daily — retroactive edits usually need approval',
              'Filter by project to build a client-billing view'] },

      { el:'worklogs', chip:'Reading a day',
        title:'Day header, then tasks',
        text:'Each day header shows IN, OUT, BREAK, Total and <b>Time Difference</b> — the gap between clocked and logged time. Below it, every task with start, end and duration; the day total sits at the bottom.',
        tips:['A large Time Difference is the usual reason a timesheet gets queried',
              'The colour legend at the bottom explains absent, leave, holiday, OD and WFH days'] }
    ]},

  /* =======================================================  HRMS · LEAVE */
  leave:{ name:'Leave', icon:'leave', product:'hrms',
    desc:'Balances, applications and holiday planning',
    steps:[
      { nav:'leave', chip:'Module', side:'right',
        title:'Leave module',
        text:'Every bucket you are entitled to, what is left in it, and one click to apply.',
        tips:['Buckets and accrual rules come from the leave policy assigned to you'] },

      { el:'leavehead', chip:'Context',
        title:'Year selector matters',
        text:'Balances are per financial or calendar year depending on policy — switch the year before you read a number. <b>+</b> opens the apply form directly.',
        tips:['Carry-forward, if allowed, appears in the new year\'s balance'] },

      { el:'lvcards', chip:'Balances',
        title:'Five leave buckets',
        text:'Comp-Off, Leave Without Pay, Penalty, Paid Leave and Sick Leave. <b>Balance</b> is what remains, <b>Booked</b> is what is used. Half days show as <code>.5</code>.',
        tips:['<b>Penalty</b> is system-generated from attendance breaches, not requested',
              '<b>Leave Without Pay</b> reduces payroll present days',
              'The <i>i</i> icon breaks a balance into opening, accrued and consumed'] },

      { el:'upleave', chip:'Pipeline',
        title:'Upcoming Leave',
        text:'Approved future leaves with approver and day count. Empty means nothing is booked ahead — worth checking before you plan a trip.',
        tips:['Pending requests appear in Inbox, not here'] },

      { el:'upholi2', chip:'Plan smart',
        title:'Stack leave against holidays',
        text:'The holiday list sits next to your balances on purpose — bridging a Thursday holiday with a Friday leave is the cheapest long weekend you will get.',
        tips:['Optional holidays are yours to choose; mandatory ones are fixed'] }
    ]},

  /* ===================================================  HRMS · ROUTE MAP */
  routemap:{ name:'Route Map', icon:'pin', product:'hrms',
    desc:'Field movement, stops and distance tracking',
    steps:[
      { nav:'routemap', chip:'Module', side:'right',
        title:'Route Map',
        text:'For field staff. Every punch and check-in carries a location, and the day is drawn as a path with time-stamped stops.',
        tips:['Needs location permission on the mobile app to record points'] },

      { el:'routebar', chip:'Scope',
        title:'Pick person and date',
        text:'One person, one day at a time. Export produces a stop-by-stop sheet suitable for travel reimbursement.',
        tips:['Managers can switch between team members here'] },

      { el:'routemapview', chip:'The path',
        title:'Reading the route',
        text:'The dashed animated line is the travelled path. Each pin is a stop with time and label — clock-in in blue, clock-out in red.',
        tips:['Distance is computed between consecutive stops',
              'Gaps in the line usually mean the app lost GPS'] },

      { el:'routetimeline', chip:'Detail', side:'left',
        title:'Timeline &amp; distance',
        text:'The same day as a vertical timeline, plus total distance, billable travel, stop count and idle time — the numbers a travel claim needs.',
        tips:['Billable travel excludes the home-to-office leg by policy'] }
    ]},

  /* ====================================================  HRMS · HOLIDAYS */
  holidays:{ name:'My Holidays', icon:'calStar', product:'hrms',
    desc:'Your location-wise holiday calendar',
    steps:[
      { nav:'holidays', chip:'Module', side:'right',
        title:'My Holidays',
        text:'The holiday calendar that actually applies to <b>you</b> — holiday lists differ by location and legal entity.',
        tips:['12 holidays listed for 2026 on your calendar'] },

      { el:'holibar', chip:'Switch view',
        title:'My Holiday vs All',
        text:'<b>My Holiday</b> shows only your applicable list; switching to all locations is useful when you coordinate with another office. The year selector moves between calendars.',
        tips:['Search jumps to a festival by name'] },

      { el:'holitable', chip:'Optional holidays',
        title:'The Optional toggle',
        text:'A holiday marked optional is one you choose — flip the toggle to opt in, subject to the maximum optional count in your policy.',
        tips:['Opting in blocks that date from being marked absent',
              'Holidays falling on a weekend usually do not carry forward'] }
    ]},

  /* ====================================================  HRMS · HELPDESK */
  helpdesk:{ name:'Help Desk', icon:'ticket', product:'hrms',
    desc:'Raise and track internal tickets',
    steps:[
      { nav:'helpdesk', chip:'Module', side:'right',
        title:'Help Desk',
        text:'Internal support: IT access, hardware, HR queries, payroll corrections. Each ticket has a category, priority, assignee and due date.',
        tips:['Use a ticket rather than a chat message when you need an audit trail'] },

      { el:'tickstats', chip:'Health check',
        title:'Four counters',
        text:'Total, Resolved, Pending and <b>Overdue</b>. Overdue is the one to act on — it means a ticket has passed its due date.',
        tips:['Counters follow the current user/status filter'] },

      { el:'tickbar', chip:'Views',
        title:'Filter and switch layout',
        text:'Narrow by user and open/closed state, choose which columns appear with <b>Field</b>, then switch between list and board layout. <b>+</b> raises a new ticket.',
        tips:['The <b>2</b> on Filter means two filters are active',
              'Board layout is easier when many tickets are in flight'] },

      { el:'tickboard', chip:'Lifecycle',
        title:'Five statuses, in order',
        text:'New → Assigned → In Progress → Resolved Waiting For Acceptance → Resolved And Closed. A ticket only closes once <b>you</b> accept the resolution.',
        tips:['Priority drives the due date via SLA rules',
              'The comment count on a ticket shows the conversation so far',
              'Resolution time keeps counting until acceptance'] }
    ]},

  /* ======================================================  HRMS · SOCIAL */
  social:{ name:'Social', icon:'mega', product:'hrms',
    desc:'Announcements, kudos and celebrations',
    steps:[
      { nav:'social', chip:'Module', side:'right',
        title:'Social',
        text:'The company feed — announcements, policy updates, kudos and celebrations, so HR news does not get lost in email.',
        tips:['Posts can be pinned by HR to stay at the top'] },

      { el:'socialpost', chip:'Post',
        title:'Share with the team',
        text:'Write an update and attach a photo, poll, kudos or file. Kudos posts tag a colleague and show up on their profile.',
        tips:['Polls are the quickest way to settle a team decision'] },

      { el:'celebrate', chip:'People', side:'left',
        title:'Celebrations',
        text:'Birthdays, work anniversaries and new joiners, generated from profile data — no one has to maintain a list.',
        tips:['Your own birthday comes from Profile → Basic Info'] }
    ]},

  /* ==================================================  HRMS · ONBOARDING */
  onboarding:{ name:'Onboarding', icon:'rocket', product:'hrms',
    desc:'Joining checklist across HR, IT and Payroll',
    steps:[
      { nav:'onboarding', chip:'Module', side:'right',
        title:'Onboarding',
        text:'A joining checklist split across owners — HR, IT, Payroll, Legal, your manager and you.',
        tips:['New joiners see this first at login'] },

      { el:'obchecklist', chip:'Checklist',
        title:'Know what is yours',
        text:'Each task shows its owner. The bar in the header is overall completion. Tasks owned by <b>You</b> are the only ones blocking your own setup.',
        tips:['Bank details and tax regime gate your first salary',
              'Form 12BB proof upload is the item people forget'] }
    ]},

  /* ===============================================  HRMS · REIMBURSEMENT */
  reimbursement:{ name:'Reimbursement', icon:'receipt', product:'hrms',
    desc:'Claim money you spent for work',
    steps:[
      { nav:'reimbursement', chip:'Module', side:'right',
        title:'Reimbursement',
        text:'Money <b>you</b> spent that the company owes back — travel, internet, client meals, certifications.',
        tips:['Approved claims are paid with salary unless finance pays out separately'] },

      { el:'reimblist', chip:'Raise a claim',
        title:'Bill, category, submit',
        text:'Attach the bill, pick a category, enter the amount and date. It routes to your reporting manager, then Finance.',
        tips:['No bill attached = automatic rejection',
              'Claim within the policy window, usually 30 days from the expense date'] },

      { el:'reimbcat', chip:'Limits',
        title:'Category limits',
        text:'Every category carries a monthly or yearly cap. Crossing it needs an exception approval, so check before you spend.',
        tips:['Limits reset per the policy period, not per claim'] }
    ]},

  /* =====================================================  HRMS · EXPENSE */
  expense:{ name:'Expense', icon:'wallet', product:'hrms',
    desc:'Company-paid spend you are accountable for',
    steps:[
      { nav:'expense', chip:'Module', side:'right',
        title:'Expense vs Reimbursement',
        text:'Expense tracks spend on a <b>company</b> card or account that you must account for. Reimbursement is money you paid from your own pocket.',
        tips:['Same approval chain, different money flow'] },

      { el:'expbar', chip:'Filters',
        title:'Period and status',
        text:'Filter by month and status, then export for the finance close. <b>Add Expense</b> records a new entry against a category.',
        tips:['Export is what finance reconciles against card statements'] },

      { el:'exptable', chip:'The ledger',
        title:'Reading the table',
        text:'Expense ID, title, category, date, amount, payment mode and status. <b>Payment Mode</b> is the important column — it decides whether money comes back to you.',
        tips:['Rejected rows show the reason under <b>•••</b>',
              'Company Card rows never pay out to you, they just need proof'] }
    ]},

  /* ===================================================  HRMS · REFERRALS */
  referrals:{ name:'Referrals', icon:'gift', product:'hrms',
    desc:'Refer candidates and track bonus',
    steps:[
      { nav:'referrals', chip:'Module', side:'right',
        title:'Referrals',
        text:'Open roles, the bonus each carries, and where your referred candidates have reached.',
        tips:['Bonus usually pays after the candidate crosses probation'] },

      { el:'refjobs', chip:'Open roles',
        title:'Positions and bonus',
        text:'Each role shows department, location and referral bonus. <b>Refer someone</b> captures name, contact and CV.',
        tips:['Referrals for closed roles are auto-archived'] },

      { el:'reflist', chip:'Tracking',
        title:'Your referrals',
        text:'Stage-by-stage progress — screening, interview rounds, offer, joined. You see status without chasing HR.',
        tips:['Joined status starts the bonus clock'] }
    ]},

  /* =================================================  HRMS · WORK DIARY */
  workdiary:{ name:'Work Diary', icon:'monitor', product:'hrms',
    desc:'Activity, screenshots, web & app usage, alerts',
    steps:[
      { nav:'workdiary', chip:'Module', side:'right',
        title:'Work Diary',
        text:'Optional productivity tracking — activity percentage, periodic screenshots, app and website usage, and alerts. Three tabs: Work Diary, Web &amp; App, Alerts.',
        tips:['Only active when the desktop agent is installed and enabled'] },

      { el:'wdstats', tab:'diary', chip:'Today vs 7 days',
        title:'Activity, not just hours',
        text:'Activity % measures keyboard and mouse engagement inside tracked time. Today\'s 0% simply means the agent has not reported yet.',
        tips:['Compare Today against the 7-day figure before drawing conclusions',
              'Tracking hours and activity % are separate numbers'] },

      { el:'wdtrend', chip:'Trend',
        title:'Last 7 days productivity',
        text:'Colour-coded bars — green above target, amber borderline, red below. Patterns matter more than any single day.',
        tips:['A red weekend bar is normal, not a problem'] },

      { el:'wdshots', chip:'Evidence',
        title:'Screenshots',
        text:'Periodic captures per user, grouped newest-first, used to verify tracked time. Retention and blur settings are policy-controlled.',
        tips:['Employees can be shown their own captures for transparency'] },

      { el:'wdintro', tab:'webapp', chip:'Web & App',
        title:'Web &amp; App monitoring',
        text:'Which sites and applications consumed the day, classified productive, neutral or unproductive. This is the tab the product tour highlights as step 3 of 8.',
        tips:['Classification is configurable — your \'unproductive\' may be research'] },

      { el:'wdapps', chip:'Top apps',
        title:'Application ranking',
        text:'Ranked usage share per application, so you can see where time actually went versus where it was planned.',
        tips:['Combine with Category split for the full picture'] },

      { el:'wdalerts', tab:'alerts', chip:'Alerts',
        title:'Alerts',
        text:'Threshold breaches — excess idle time, blocked-site visits, failed uploads, devices going offline — plus positive alerts when someone beats target.',
        tips:['Critical alerts are the ones worth a conversation, not a reprimand'] }
    ]},

  /* ==================================================  PAYROLL · DASHBOARD */
  'p-dash':{ name:'Payroll Dashboard', icon:'grid', product:'payroll',
    desc:'Fixed pay, deductions, chart and recent slips',
    steps:[
      { nav:'p-dash', chip:'You switched app', side:'right',
        title:'Welcome to Payroll',
        text:'This is a separate app with its own sidebar — <code>payroll.superworks.com</code>. Same login, money-focused menu.',
        tips:['The lock icon top-right re-authenticates for sensitive views',
              'Use <b>Switch app</b> at the bottom of the sidebar to go back to HRMS'] },

      { el:'salarycard', chip:'Your number',
        title:'Base Salary card',
        text:'Your base salary with an eye toggle to hide it on a shared screen. Everything else on this page derives from it.',
        tips:['Base salary is monthly gross before deductions',
              'Hide it before screen-sharing'] },

      { el:'paytiles', chip:'FY summary',
        title:'Four financial-year totals',
        text:'<b>Total Fix Pay</b> paid so far, <b>Total Deductions</b>, <b>Overtime</b> and <b>Bonus</b> — all for the selected financial year, not the month.',
        tips:['₹1,68,000 fix pay ÷ ₹56,000 net = three months processed',
              'Financial year runs April to March'] },

      { el:'paychart', chip:'Trend',
        title:'Earnings and Deductions',
        text:'Month-by-month bars across the FY. Empty months are simply not processed yet. Any dip means a deduction, unpaid leave or a mid-year revision.',
        tips:['Switch FY with the selector to compare years',
              'Hover a bar for the exact amount'] },

      { el:'payrecent', chip:'Slips',
        title:'Recent Salary',
        text:'Total earning, total deduction and net payable per month. Click a month to open the full slip; <b>•••</b> downloads the PDF.',
        tips:['Net Payable is what actually hit your bank',
              'March 2026 is lower — that is a mid-year revision, visible here'] }
    ]},

  'p-bonus':{ name:'My Bonus & Deduction', icon:'plusSq', product:'payroll',
    desc:'One-off additions and subtractions',
    steps:[
      { nav:'p-bonus', chip:'Module', side:'right',
        title:'Bonus &amp; Deduction',
        text:'One-off amounts added to or removed from a specific month — festival bonus, incentive, recovery, statutory deductions.',
        tips:['Recurring components live in the salary template, not here'] },

      { el:'bonusbar', chip:'Scope',
        title:'Financial year filter',
        text:'Entries are listed per FY. Request raises a bonus or corrects a deduction; it needs Payroll approval to take effect.',
        tips:['Check entries before payroll locks, usually around the 25th'] },

      { el:'bonustable', chip:'Rows',
        title:'What each row means',
        text:'Month, type, component, reason and amount. <b>Professional Tax</b> (₹200) and <b>Employee EPF</b> (12% of Basic) are statutory and appear every month automatically.',
        tips:['PT is a state tax with a fixed monthly slab',
              'A wrong deduction here is worth a Help Desk ticket immediately'] }
    ]},

  'p-earning':{ name:'My Earning & Deduction', icon:'plusSq', product:'payroll',
    desc:'Monthly component-level breakdown',
    steps:[
      { nav:'p-earning', chip:'Module', side:'right',
        title:'Earning &amp; Deduction',
        text:'The component-level view of every processed month — how ₹58,000 gross splits into Basic, HRA and allowances, and what is taken out.',
        tips:['This is the arithmetic behind your salary slip'] },

      { el:'earntable', chip:'The maths',
        title:'Follow one row across',
        text:'Basic ₹29,000 (50% of gross) → HRA ₹11,600 (40% of Basic) → Special Allowance absorbs the remainder → Gross ₹58,000 − deductions ₹2,000 = <b>Net ₹56,000</b>.',
        tips:['Special Allowance is the balancing figure, so it moves on revision',
              'HRA matters for rent exemption under the Old Regime'] }
    ]},

  'p-tds':{ name:'My TDS Declaration', icon:'filePct', product:'payroll',
    desc:'Declare investments to reduce monthly TDS',
    steps:[
      { nav:'p-tds', chip:'Module', side:'right',
        title:'TDS Declaration',
        text:'Tell payroll what you plan to invest so tax is spread evenly across the year instead of hitting you in March.',
        tips:['Declaration is a promise; proof is the follow-up'] },

      { el:'tdsbar', chip:'Context',
        title:'Regime decides the value',
        text:'You are on the <b>New Regime</b>, where most 80C and 80D deductions do not apply — so declaring gains little unless you switch regime first.',
        tips:['Check My Tax Regime before spending time here',
              'Regime can only be switched once per FY'] },

      { el:'tdstable', chip:'Deadline',
        title:'Declare, then prove',
        text:'Declaration → proof upload → HR verification → TDS recalculated in the next cycle. Miss the proof window and the declared benefit is reversed.',
        tips:['Your proof window closes 20 Aug 2026',
              'Reversal in Feb/Mar means a painful final-quarter deduction'] }
    ]},

  'p-exempt':{ name:'TDS Exemption Benefit', icon:'shield', product:'payroll',
    desc:'Exemptions applied on earning components',
    steps:[
      { nav:'p-exempt', chip:'Module', side:'right',
        title:'Exemption on earnings',
        text:'Different from declaration — these are exemptions attached to <b>salary components</b> such as HRA, LTA and the standard deduction.',
        tips:['Declaration = investments · Exemption = pay components'] },

      { el:'exempttable', chip:'Rows',
        title:'Max exempt vs claimed',
        text:'Each row shows the statutory section, the maximum exemptible amount and what you actually claimed. <b>Standard Deduction ₹75,000</b> is applied automatically with no proof.',
        tips:['HRA exemption needs rent receipts and, above ₹1 L/yr, the landlord PAN',
              'Under the New Regime, HRA usually cannot be claimed'] }
    ]},

  'p-12bb':{ name:'My Form 12BB', icon:'file', product:'payroll',
    desc:'Statutory proof statement for claims',
    steps:[
      { nav:'p-12bb', chip:'Module', side:'right',
        title:'Form 12BB',
        text:'The statutory statement where you formally declare rent, home-loan interest, LTA and Chapter VI-A deductions, with evidence attached.',
        tips:['Required by the Income Tax Act — not a Superworks-only form'] },

      { el:'f12bbtable', chip:'Per year',
        title:'One submission per FY',
        text:'Each financial year has its own record and status. <b>Upload proof</b> attaches rent receipts, the loan interest certificate and travel bills.',
        tips:['Landlord PAN is mandatory when annual rent exceeds ₹1,00,000',
              'Once verified by HR the row locks — corrections need a reopen request'] }
    ]},

  'p-prevtds':{ name:'Previous Employment TDS', icon:'fileClock', product:'payroll',
    desc:'Carry prior-employer income into this FY',
    steps:[
      { nav:'p-prevtds', chip:'Module', side:'right',
        title:'Previous Employment TDS',
        text:'Joined mid-year? Your new employer only knows what it paid you. Without prior income, annual tax is under-computed and March hurts.',
        tips:['Only relevant in the FY you changed jobs'] },

      { el:'prevtable', chip:'What to add',
        title:'Income, TDS, PF',
        text:'Enter taxable income, TDS already deducted and PF contributed at the previous employer, sourced from Form 16 or Form 12B.',
        tips:['HR verifies before it changes your TDS',
              'Skipping this is the single most common cause of a March tax shock'] }
    ]},

  'p-advance':{ name:'My Advance', icon:'coins', product:'payroll',
    desc:'Pull salary forward, recovered next month',
    steps:[
      { nav:'p-advance', chip:'Module', side:'right',
        title:'Salary Advance',
        text:'A one-time pull-forward of your own salary, recovered in full from the next payroll run.',
        tips:['No interest — but the next month\'s net pay drops by the full amount'] },

      { el:'advtable', chip:'Eligibility',
        title:'Limit and approval',
        text:'Eligibility is policy-driven, commonly a share of Basic — ₹29,000 here. Request → manager → Finance, then it is added to the next payout.',
        tips:['An open advance usually blocks a second request',
              'Use a Loan instead if you need to spread repayment'] }
    ]},

  'p-loan':{ name:'My Loan', icon:'bank', product:'payroll',
    desc:'Company loan repaid through EMIs',
    steps:[
      { nav:'p-loan', chip:'Module', side:'right',
        title:'Company Loan',
        text:'A larger facility repaid as EMIs deducted from salary until the principal closes.',
        tips:['Interest, if any, is set by policy and shown on the schedule'] },

      { el:'loantable', chip:'Schedule',
        title:'Principal, EMI, progress',
        text:'Outstanding principal, monthly EMI and EMIs paid versus total. The schedule shows exactly which month closes the loan.',
        tips:['EMI deduction appears on every salary slip until closure',
              'Prepayment usually needs a Finance request'] },

      { el:'loancompare', chip:'Compare', side:'top',
        title:'Advance or Loan?',
        text:'Advance = one month, full recovery. Loan = many months, EMI recovery. Pick by how much next month\'s net pay can absorb.',
        tips:['Model the next-month net before you request either'] }
    ]},

  'p-slip':{ name:'My Salary Slip', icon:'fileText', product:'payroll',
    desc:'Monthly payslips and PDF downloads',
    steps:[
      { nav:'p-slip', chip:'Module', side:'right',
        title:'Salary Slip',
        text:'The document you need for loans, visas and rent agreements — one per processed month, downloadable as PDF.',
        tips:['Slips only appear after payroll is processed and published'] },

      { el:'sliplist', chip:'The list',
        title:'Payable days matter',
        text:'Month, <b>payable days</b>, total earning, total deduction and net payable. Payable days below the month length means loss of pay somewhere.',
        tips:['Status Paid means the payout is released',
              'PDF is the signed version — screenshots are not accepted externally'] },

      { el:'slipbreak', chip:'Anatomy', side:'left',
        title:'Reading a slip',
        text:'Earnings add to <b>Gross (A)</b>, deductions to <b>(B)</b>, and A − B is your net credit. Employer contributions sit outside net pay but inside CTC.',
        tips:['Verify Basic and HRA against your salary template',
              'PT and EPF are statutory and appear every month'] }
    ]},

  'p-regime':{ name:'My Tax Regime', icon:'scale', product:'payroll',
    desc:'Choose New or Old regime per financial year',
    steps:[
      { nav:'p-regime', chip:'Module', side:'right',
        title:'Tax Regime',
        text:'One decision that changes your take-home for the whole year — New Regime with lower rates and almost no exemptions, or Old Regime with higher rates and full deductions.',
        tips:['This choice drives every other tax screen in Payroll'] },

      { el:'regimetable', chip:'History',
        title:'Year-by-year record',
        text:'Your regime per FY with approval status. FY 2026-27 and 2025-26 are <b>Approved</b> on the New Regime; older years show no approval because the workflow came later.',
        tips:['Approved means payroll has locked it for that year',
              '<b>•••</b> raises a change request while the year is still open'] },

      { el:'regimecompare', chip:'Decide',
        title:'Which one fits you',
        text:'New Regime wins when you have few investments and no rent claim. Old Regime wins when 80C, HRA and home-loan interest add up to a large number.',
        tips:['Rule of thumb: total deductions above roughly ₹4 L favour Old',
              'Switch before the first payroll of the FY is locked'] }
    ]},

  'p-template':{ name:'My Salary Template', icon:'layout', product:'payroll',
    desc:'The formulas behind your CTC',
    steps:[
      { nav:'p-template', chip:'Module', side:'right',
        title:'Salary Template',
        text:'The rulebook payroll runs every month. Not amounts — <b>formulas</b>. Read this once and your slip stops being a mystery.',
        tips:['Template name here is <b>Final Sal Structure</b>'] },

      { el:'tmplbar', chip:'Masking',
        title:'Amounts are masked',
        text:'Figures show as <code>*****</code> by default so the screen is safe to share. The eye icon reveals them.',
        tips:['Masking is per-session, it re-enables on reload'] },

      { el:'tmpltable', chip:'Read the formulas',
        title:'Four blocks, two totals',
        text:'<b>Earnings</b> → Gross (A). <b>Employee Contribution</b> → Total (B). <b>Net Payable = A − B</b>. Then <b>Employer Contribution</b> (C), and <b>Cost To Company = A + C</b>.',
        tips:['Basic = 50% of gross, floored at ₹13,897 (the PF wage ceiling)',
              'HRA = min(gross − Basic, Basic × 0.4)',
              'Special Allowances is a fixed balancing amount',
              'CTC includes employer EPF, so it is always above your gross'] }
    ]},

  'p-report':{ name:'My Report', icon:'chart', product:'payroll',
    desc:'Downloadable payroll and tax statements',
    steps:[
      { nav:'p-report', chip:'Module', side:'right',
        title:'My Report',
        text:'Self-service statements — salary register, TDS summary, PF/ESIC, reimbursement and loan ledgers, annual CTC.',
        tips:['These are the documents auditors and banks ask for'] },

      { el:'reportcards', chip:'Pick one',
        title:'Six report types',
        text:'Each card explains what it contains before you download, so you do not export three wrong files first.',
        tips:['Salary register is the usual answer for a bank or landlord',
              'Annual CTC statement is what you quote in a job change'] },

      { el:'reportrecent', chip:'History',
        title:'Recently generated',
        text:'Past exports with period, timestamp and format, re-downloadable without regenerating.',
        tips:['Large ranges generate in the background and appear here when ready'] }
    ]},

  'p-form16':{ name:'My Form 16', icon:'form16', product:'payroll',
    desc:'Annual TDS certificate for filing ITR',
    steps:[
      { nav:'p-form16', chip:'Module', side:'right',
        title:'Form 16',
        text:'Your annual TDS certificate — the single document you need to file your income tax return.',
        tips:['Issued after the Q4 TDS return is filed, usually by mid-June'] },

      { el:'f16table', chip:'Availability',
        title:'One per financial year',
        text:'FY 2025-26 was uploaded by Divyabharti Baraskar on 03 Jun 2026. Use the year selector for older certificates and <b>•••</b> to download.',
        tips:['If a year is missing, raise a Help Desk ticket with Payroll'] },

      { el:'f16info', chip:'Anatomy',
        title:'Part A and Part B',
        text:'<b>Part A</b> is the TRACES-generated TDS deposit record. <b>Part B</b> is the salary and deduction detail. You need both to file.',
        tips:['Cross-check Part A against your Form 26AS on the IT portal',
              'Add previous-employer Form 16 too if you changed jobs mid-year'] }
    ]}
  };

  /* ============================================  CURATED FULL PRODUCT TOUR */
  const FULL = { name:'Full product tour', icon:'sparkle', steps:[
    { el:'sidebar', side:'right', chip:'1 · Orientation',
      title:'Two apps, one login',
      text:'The rail on the left is <b>HRMS</b> — attendance, leave, people, operations. Payroll is a second app with its own menu. <b>Switch app</b> at the bottom moves between them.',
      tips:['Icons collapse to keep the workspace wide','The blue bar marks where you are'] },

    { el:'search', side:'bottom', chip:'2 · Move fast',
      title:'Search anything',
      text:'One box for menus and people. Type a colleague\'s name to jump straight to their profile, or a screen name to jump to that module.',
      tips:['Fastest way to reach a deep screen'] },

    { el:'guidebtn', side:'bottom', chip:'3 · Guides',
      title:'Guide Center',
      text:'Every module has its own walkthrough. The counter shows how many you have finished — open it any time to replay one.',
      tips:['Guides auto-open the first time you open a tab','Toggle that off inside the Guide Center'] },

    { goto:{ mod:'dashboard', tab:'overview' }, el:'hours', chip:'4 · Your day',
      title:'Dashboard first',
      text:'Expected, actual and remaining hours, plus early-out and overtime. This strip answers "am I on track today".',
      tips:['Red bars in Timelogs mean a missing punch — fix those first'] },

    { goto:{ mod:'attendance', tab:'mine' }, el:'attmetrics', chip:'5 · What pays you',
      title:'Attendance decides payroll',
      text:'Payroll reads <b>Payroll Present Days</b>, Absent, On Leave and Missing Out from this strip. Everything on your salary slip traces back to here.',
      tips:['Keep Time Difference small','Regularise missing punches before month end'] },

    { goto:{ mod:'leave', tab:null }, el:'lvcards', chip:'6 · Time off',
      title:'Leave balances',
      text:'Five buckets with balance and booked counts. Apply from any card; Penalty is generated by the system, not requested.',
      tips:['Bridge leaves with holidays for longer breaks'] },

    { goto:{ mod:'p-dash', tab:null }, el:'paytiles', chip:'7 · Money',
      title:'Payroll app',
      text:'Financial-year fix pay, deductions, overtime and bonus — plus the monthly chart and your recent slips.',
      tips:['The eye icon hides your salary on shared screens'] },

    { goto:{ mod:'p-template', tab:null }, el:'tmpltable', chip:'8 · The rulebook',
      title:'Salary Template closes the loop',
      text:'Gross (A) − Employee contribution (B) = Net. Add employer contribution (C) to reach Cost To Company. Read this once and every slip makes sense.',
      tips:['Basic = 50% of gross · HRA = min(gross − Basic, Basic × 0.4)','You are done — open any tab for its own guide'] }
  ]};

  w.SW.TOURS = T;
  w.SW.FULL = FULL;
})(window);
