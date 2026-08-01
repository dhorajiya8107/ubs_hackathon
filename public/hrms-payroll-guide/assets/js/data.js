/* ==========================================================================
   data.js — icons, navigation map and sample data for both products
   ========================================================================== */
(function (w) {
  'use strict';

  /* ------------------------------------------------------------------ ICONS */
  const I = {
    grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    user:'M12 11a4 4 0 100-8 4 4 0 000 8zM4.5 21a7.5 7.5 0 0115 0',
    mail:'M3 6h18v12H3zM3 7l9 6 9-6',
    users:'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20a6.5 6.5 0 0113 0M17 11.5a3 3 0 100-6M18 20h3.5a5.5 5.5 0 00-4-5.3',
    calCheck:'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4M9.5 15.5l1.8 1.8 3.4-3.6',
    leave:'M15 4h4v16h-4M11 8l-4 4 4 4M7 12h9',
    pin:'M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
    calStar:'M4 6h16v15H4zM8 3v4M16 3v4M4 10h16M12 12.4l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6L8.2 15l2.6-.4z',
    ticket:'M3 9.5V7h18v2.5a2.5 2.5 0 000 5V17H3v-2.5a2.5 2.5 0 000-5zM9 7v10',
    mega:'M3 11v3l11 5V6zM14 8.5h4a3.5 3.5 0 010 7h-4M7 15v5',
    rocket:'M14 4c3.5 0 6 2.5 6 6-2.5 5-6.5 7.5-10 8.5L7 15C8 11.5 10 7 14 4zM7.5 14.5L5 17l2 2 2.5-2.5M14.5 9.5a1.4 1.4 0 100-2.8',
    receipt:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9.5 8h5M9.5 12h5',
    wallet:'M3 8a2 2 0 012-2h14v12a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 10h11v5H3M17.5 12.5h.01',
    gift:'M3 10h18v4H3zM4 14h16v7H4zM12 10v11M8 10a2.5 2.5 0 010-5c2 0 4 5 4 5M16 10a2.5 2.5 0 000-5c-2 0-4 5-4 5',
    monitor:'M3 5h18v11H3zM9 20h6M12 16v4M7 11l2.5-2.5L12 11l3-4',
    plusSq:'M4 5h16v14H4zM12 9v6M9 12h6',
    filePct:'M6 3h8l4 4v14H6zM14 3v4h4M9.5 10.5h.01M14.5 15.5h.01M15 10l-6 6',
    shield:'M12 3l8 3v6c0 5-3.4 8.2-8 9.5C7.4 20.2 4 17 4 12V6zM8.8 12.2l2.2 2.2 4.2-4.4',
    file:'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h4',
    fileClock:'M6 3h8l4 4v6M14 3v4h4M6 3v18h6M17 21a4 4 0 100-8 4 4 0 000 8zM17 15.5V17l1.2.8',
    coins:'M4 20c1.5-2.5 4-4 8-4s6.5 1.5 8 4M12 3a3 3 0 100 6 3 3 0 000-6M6.5 10.5A2 2 0 106.5 6M17.5 10.5A2 2 0 1017.5 6',
    bank:'M3 10l9-6 9 6M5 10v9M19 10v9M3 20h18M9 20v-6h6v6',
    fileText:'M6 3h8l4 4v14H6zM14 3v4h4M9 11h6M9 15h6M9 19h3',
    scale:'M12 4v16M6 20h12M12 6l-6 2 3 5H3l3-5M12 6l6 2-3 5h6l-3-5',
    layout:'M4 4h16v16H4zM4 9h16M9 9v11',
    chart:'M4 20V6M4 20h16M8 20v-6M12.5 20V9M17 20v-9',
    form16:'M6 3h8l4 4v14H6zM14 3v4h4M9 12h3M9 16h6M15.5 11v2',
    clock:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7.5V12l3 2',
    bell:'M6 10a6 6 0 1112 0c0 5 2 6 2 6H4s2-1 2-6M10 20a2 2 0 004 0',
    check:'M5 13l4 4L19 7',
    hourglass:'M7 3h10v3l-5 6 5 6v3H7v-3l5-6-5-6z',
    run:'M13 4a1.6 1.6 0 100-.1M11.5 8L8 11l2 3 1 6M11.5 8l4 2 1 4M8 20l3-4',
    heart:'M12 20s-7-4.3-7-9.2A4 4 0 0112 8a4 4 0 017 2.8c0 4.9-7 9.2-7 9.2z',
    zap:'M13 3L5 14h6l-1 7 8-11h-6z',
    target:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 16a4 4 0 100-8 4 4 0 000 8zM12 13a1 1 0 100-2',
    sun:'M12 17a5 5 0 100-10 5 5 0 000 10zM12 2v2M12 20v2M4 12H2M22 12h-2M5.6 5.6L4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4',
    down:'M12 4v12m-5-5l5 5 5-5M5 20h14',
    filter:'M4 6h16l-6 7v5l-4 2v-7z',
    plus:'M12 5v14M5 12h14',
    eye:'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
    lock:'M5 11h14v10H5zM8 11V8a4 4 0 018 0v3M12 15v2',
    briefcase:'M3 8h18v12H3zM8 8V5h8v3M3 13h18',
    sparkle:'M12 3l1.9 4.4L18 9.2l-3.6 2.3.9 4.5L12 13.7 8.7 16l.9-4.5L6 9.2l4.1-1.8z',
    board:'M4 4h16v13H4zM8 9h8M8 13h5',
    swap:'M4 8h13l-3-3m3 11H4l3 3'
  };

  /* --------------------------------------------------------------- NAV MAPS */
  const NAV = {
    hrms: [
      { g:'Workspace' },
      { id:'dashboard', label:'Dashboard', icon:'grid',
        tabs:[['overview','Overview'],['team','Dashboard'],['att','Attendance'],['lv','Leave']] },
      { id:'profile', label:'My Profile', icon:'user' },
      { id:'inbox', label:'Inbox', icon:'mail', crumb:'Attendance Request' },
      { g:'People' },
      { id:'employee', label:'Employee', icon:'users',
        tabs:[['dir','Employee Directory'],['tree','Organization Tree'],['list','Employee List'],
              ['add','Add Employee Request'],['prob','Internship / Probation'],['agr','Agreement List'],
              ['resign','Resignation / Revoke']] },
      { id:'attendance', label:'Attendance', icon:'calCheck',
        tabs:[['mine','My Attendance'],['status','My Status Report']] },
      { id:'leave', label:'Leave', icon:'leave' },
      { id:'routemap', label:'Route Map', icon:'pin' },
      { id:'holidays', label:'My Holidays', icon:'calStar' },
      { g:'Operations' },
      { id:'helpdesk', label:'Help Desk', icon:'ticket', crumb:'My Tickets' },
      { id:'social', label:'Social', icon:'mega' },
      { id:'onboarding', label:'Onboarding', icon:'rocket' },
      { id:'reimbursement', label:'Reimbursement', icon:'receipt' },
      { id:'expense', label:'Expense', icon:'wallet' },
      { id:'referrals', label:'Referrals', icon:'gift' },
      { id:'workdiary', label:'Work Diary', icon:'monitor', badge:'New',
        tabs:[['diary','Work Diary'],['webapp','Web & App'],['alerts','Alerts']] }
    ],
    payroll: [
      { g:'Payroll' },
      { id:'p-dash', label:'Dashboard', icon:'grid' },
      { id:'p-bonus', label:'My Bonus & Deduction', icon:'plusSq' },
      { id:'p-earning', label:'My Earning & Deduction', icon:'plusSq' },
      { g:'Tax & Declarations' },
      { id:'p-tds', label:'My TDS Declaration', icon:'filePct' },
      { id:'p-exempt', label:'My TDS Earning Exemption Benefit', icon:'shield' },
      { id:'p-12bb', label:'My Form 12BB', icon:'file' },
      { id:'p-prevtds', label:'My Previous Employment TDS', icon:'fileClock' },
      { g:'Money' },
      { id:'p-advance', label:'My Advance', icon:'coins' },
      { id:'p-loan', label:'My Loan', icon:'bank' },
      { id:'p-slip', label:'My Salary Slip', icon:'fileText' },
      { id:'p-regime', label:'My Tax Regime', icon:'scale' },
      { id:'p-template', label:'My Salary Template', icon:'layout' },
      { id:'p-report', label:'My Report', icon:'chart' },
      { id:'p-form16', label:'My Form 16', icon:'form16' }
    ]
  };

  /* -------------------------------------------------------------- SAMPLE DATA */
  const D = {
    me:{
      name:'Kinalkumar Vaghasiya', display:'Kinal Vaghaisya', role:'WordPress Developer',
      dept:'Operations', code:'IN.01.01.1397', email:'kinal.vaghasiya@superworks.net',
      phone:'+91-9998298232', tenure:'3 Year 7 Months 14 Days', joined:'Mon 19 Dec, 2022',
      manager:'Chiron Modi', managerCode:'IN.01.01.0866', location:'Varachha (Surat)',
      company:'Ultimate Business Systems Pvt. Ltd.', dob:'15/09/1998', gender:'Male',
      marital:'Unmarried', blood:'B+', birthPlace:'Navsari', nationality:'Indian',
      baseSalary:58000
    },

    /* --- dashboard tiles ------------------------------------------------- */
    hours:[
      { v:'187 H : 00 M', l:'Expected Working Hours', c:'--brand-500', cs:'--brand-50', ic:'calCheck' },
      { v:'00 H : 00 M',  l:'Actual Working Hours',  c:'--mint-500',  cs:'--mint-50',  ic:'check' },
      { v:'187 H : 00 M', l:'Remaining Working Hours',c:'--amber-500', cs:'--amber-50', ic:'hourglass' },
      { v:'00 H : 00 M',  l:'Total Early Out',       c:'--coral-500', cs:'--coral-50', ic:'run' },
      { v:'00 H : 00 M',  l:'Total Overtime Hours',  c:'--grape-500', cs:'--grape-50', ic:'clock' }
    ],

    myAttendanceSummary:[
      { b:'51 H : 00 M : 00 S', s:'Expected Working Hours', hint:1 },
      { b:'51 H : 11 M : 20 S', s:'Actual Working Hours', hint:1, c:'--mint-600' },
      { b:'42 H : 30 M : 00 S', s:'Working Hours Without OT', hint:1 },
      { b:'50 H : 51 M : 22 S', s:'Task Tracked Hours' },
      { b:'00 H : 19 M : 58 S', s:'Time Difference', hint:1, c:'--amber-600' },
      { b:'6',   s:'Clock In Days' },
      { b:'6 / 6', s:'Payroll Present Days', c:'--mint-600' },
      { b:'0',   s:'OD/Remote work' },
      { b:'0',   s:'Absent', c:'--coral-500' },
      { b:'0',   s:'Shift Not Start', c:'--coral-500' },
      { b:'0',   s:'On Leave', c:'--coral-500' },
      { b:'0',   s:'Missing Out', c:'--coral-500' },
      { b:'0',   s:'Late IN', c:'--coral-500' },
      { b:'0',   s:'Early Out', c:'--coral-500' }
    ],

    attendance:[
      { d:'Sat 01 Aug, 2026', day:'FD', st:'ongoing', in:'09:17 AM', out:'-', tot:'-', br:'-', prod:'-', extra:'-' },
      { d:'Fri 31 Jul, 2026', day:'FD', st:'P', in:'08:02 AM', out:'10:16 PM', tot:'13 H : 21 M', br:'00 H : 52 M', prod:'13 H : 21 M', extra:'04 H : 51 M' },
      { d:'Thu 30 Jul, 2026', day:'FD', st:'P', in:'08:00 AM', out:'05:41 PM', tot:'09 H : 17 M', br:'00 H : 23 M', prod:'09 H : 17 M', extra:'00 H : 47 M' },
      { d:'Wed 29 Jul, 2026', day:'FD', st:'P', in:'08:01 AM', out:'06:19 PM', tot:'09 H : 30 M', br:'00 H : 47 M', prod:'09 H : 30 M', extra:'01 H : 00 M' },
      { d:'Tue 28 Jul, 2026', day:'FD', st:'P', in:'08:03 AM', out:'06:18 PM', tot:'09 H : 30 M', br:'00 H : 44 M', prod:'09 H : 30 M', extra:'01 H : 00 M' },
      { d:'Mon 27 Jul, 2026', day:'FD', st:'P', in:'08:26 AM', out:'06:18 PM', tot:'09 H : 31 M', br:'00 H : 20 M', prod:'09 H : 31 M', extra:'01 H : 01 M' },
      { d:'Sun 26 Jul, 2026', day:'WK', st:'-', in:'-', out:'-', tot:'-', br:'-', prod:'-', extra:'-' }
    ],

    worklogs:[
      { date:'Sat 01 Aug, 2026', in:'09:17 AM', out:'-', br:'00:00', tot:'--:--', rows:[] },
      { date:'Fri 31 Jul, 2026', in:'08:02 AM', out:'10:16 PM', br:'00 H : 52 M', tot:'13 H : 21 M', diff:'00 H : 11 M', sum:'13 H : 10 M', rows:[
        ['Checking Live Site Deployment, Book Demo Calendar & Form In Sup…','Recurring Tasks','Page development','08:03 AM','08:34 AM','00 H : 31 M'],
        ['HROne Alternative','Paid Campaign','Page development','08:34 AM','11:32 AM','02 H : 58 M'],
        ['Zoho Alternative','Paid Campaign','Page development','11:32 AM','12:45 PM','01 H : 12 M'],
        ['Implementing Compliance Form & Report Design & Structure Chang…','Development','Page development','01:09 PM','01:29 PM','00 H : 20 M'],
        ['Implementing Compliance Form & Report Design & Structure Chang…','Development','Page development','02:04 PM','04:45 PM','02 H : 40 M'],
        ['Hackathon Team Meeting','Content Writing','Meeting','04:45 PM','05:15 PM','00 H : 30 M'],
        ['Implementing City Wise Wages Listing & Detail Page.','Development','Page development','05:15 PM','05:25 PM','00 H : 09 M'],
        ['Hackathon Team Meeting','Content Writing','Meeting','05:25 PM','06:00 PM','00 H : 34 M'],
        ['Hackathon event','Content Writing','Page development','06:00 PM','10:16 PM','04 H : 16 M']
      ]},
      { date:'Thu 30 Jul, 2026', in:'08:00 AM', out:'05:41 PM', br:'00 H : 23 M', tot:'09 H : 17 M', diff:'00 H : 05 M', sum:'09 H : 12 M', rows:[
        ['Checking Live Site Deployment, Book Demo Calendar & Form In Sup…','Recurring Tasks','Page development','08:01 AM','08:43 AM','00 H : 42 M'],
        ['Forced reflow Page Speed Error','Development','Page development','08:43 AM','09:54 AM','01 H : 10 M'],
        ['City Wise Minimum Wages — schema & internal links','Development','Page development','09:54 AM','12:30 PM','02 H : 36 M'],
        ['Payroll Software Landing Revamp','Paid Campaign','Page development','01:20 PM','05:41 PM','04 H : 21 M']
      ]}
    ],

    holidays:[
      ['Makar Sankaranti','Wed 14 Jan, 2026','🪁','--sky-50'],
      ['Republic Day','Mon 26 Jan, 2026','🎖️','--amber-50'],
      ['Dhuleti','Wed 04 Mar, 2026','🎨','--coral-50'],
      ['Independence Day','Sat 15 Aug, 2026','🇮🇳','--amber-50'],
      ['Raksha Bandhan','Fri 28 Aug, 2026','🧿','--grape-50'],
      ['Janmashtami','Fri 04 Sep, 2026','🪈','--mint-50'],
      ['Ganesh Visarjan','Fri 25 Sep, 2026','🐘','--grape-50'],
      ['Dussehra','Wed 21 Oct, 2026','🏹','--amber-50'],
      ['Diwali','Sun 08 Nov, 2026','🪔','--coral-50'],
      ['Diwali Vacation','Mon 09 Nov, 2026','🪔','--coral-50'],
      ['Diwali Vacation','Tue 10 Nov, 2026','🪔','--coral-50'],
      ['Diwali Vacation','Wed 11 Nov, 2026','🪔','--coral-50']
    ],

    leaveTypes:[
      { n:'Comp-Off', bal:'0', bk:'1', ic:'swap', c:'--sky-500', cs:'--sky-50' },
      { n:'Leave Without Pay', bal:'0', bk:'1', ic:'run', c:'--coral-500', cs:'--coral-50' },
      { n:'PENALTY', bal:'0', bk:'1', ic:'zap', c:'--grape-500', cs:'--grape-50' },
      { n:'Paid Leave 2026', bal:'3.5', bk:'2.5', ic:'sun', c:'--amber-500', cs:'--amber-50' },
      { n:'Sick Leave 2026', bal:'3', bk:'3', ic:'heart', c:'--mint-500', cs:'--mint-50' }
    ],

    employees:[
      ['Abhinav Mishra','Software Support Executive','+91-8401802339','Varachha (Surat)','Software Support','2 Years 2 Months','#3b74ef'],
      ['Abinash Parida','Node Js Developer | SUPE…','+91-6354985788','Varachha (Surat)','Operations','Fresher','#f4566c'],
      ['Ajaysinh Chavda','Software Support Executive','+91-7203058105','Ahmedabad','Software Support','1 Year 11 Months','#10b981'],
      ['Akshay Nakrani','Video Editor and Graphic …','+91-9327026396','Varachha (Surat)','Marketing','3 Years 3 Months','#8b5cf6'],
      ['Amidhara Dhanani','SEO Executive | SUPERW…','+91-9265412925','Varachha (Surat)','Marketing','1 Year 2 Months','#f59e0b'],
      ['Amisha Rakholiya','SEO Executive | UBS0015','+91-7990280340','Varachha (Surat)','Marketing','2 Years 2 Months','#0ea5e9'],
      ['Bhargavi Devmurari','Pre Sales Executive | SUP…','+91-9724401558','Varachha (Surat)','Sales','1 Year 8 Months','#e03e56'],
      ['Bhavesh Chaturvedi','Technical Content Writer …','+91-8320145677','Varachha (Surat)','Marketing','4 Years 1 Month','#059669'],
      ['Bhavesh Parate','Software Support Executive','+91-9821345612','Varachha (Surat)','Software Support','2 Years 6 Months','#7c3aed'],
      ['Bhavisha Khatiwala','Financial Officer | IN.01.0…','+91-9033214578','Varachha (Surat)','Accounts','5 Years 2 Months','#2559d6']
    ],

    tickets:[
      { grp:'New', n:0, rows:[] },
      { grp:'Assigned', n:0, rows:[] },
      { grp:'In Progress', n:1, rows:[
        ['#929','Want A Download Access For CSV Fi…','High','System & IT Networks','Ritik','Thu 22 Jan, 2026','Sun 31 Jan, 2027 12:30 PM','4391 H : 29 M',6]
      ]},
      { grp:'Resolved Waiting For Acceptance', n:0, rows:[] },
      { grp:'Resolved And Closed', n:0, rows:[] }
    ],

    /* --- payroll ---------------------------------------------------------- */
    payroll:{
      tiles:[
        { v:'₹1,68,000.00', l:'Total Fix Pay', c:'--brand-500', cs:'--brand-50', ic:'coins' },
        { v:'₹6,000.00',   l:'Total Deductions', c:'--coral-500', cs:'--coral-50', ic:'filePct' },
        { v:'₹0.00',       l:'Total Overtime', c:'--amber-500', cs:'--amber-50', ic:'clock' },
        { v:'₹0.00',       l:'Total Bonus', c:'--mint-500', cs:'--mint-50', ic:'gift' }
      ],
      chart:[
        { m:'Apr', e:58000, d:2000 }, { m:'May', e:58000, d:2000 }, { m:'Jun', e:58000, d:2000 },
        { m:'Jul', e:0, d:0 }, { m:'Aug', e:0, d:0 }, { m:'Sep', e:0, d:0 }, { m:'Oct', e:0, d:0 },
        { m:'Nov', e:0, d:0 }, { m:'Dec', e:0, d:0 }, { m:'Jan', e:0, d:0 }, { m:'Feb', e:0, d:0 }, { m:'Mar', e:0, d:0 }
      ],
      recent:[
        ['June - 2026','₹58,000.00','₹2,000.00','₹56,000.00'],
        ['May - 2026','₹58,000.00','₹2,000.00','₹56,000.00'],
        ['April - 2026','₹58,000.00','₹2,000.00','₹56,000.00'],
        ['March - 2026','₹52,000.00','₹2,000.00','₹50,000.00']
      ],
      regimes:[
        ['2026 - 2027','New Regime','Approved'],
        ['2025 - 2026','New Regime','Approved'],
        ['2024 - 2025','New Regime','-'],
        ['2023 - 2024','New Regime','-'],
        ['2022 - 2023','Old Regime','-']
      ],
      template:[
        { sec:'Earnings' },
        { n:'Basic', f:'Formula Round(([SALARY] < 13897) ? [SALARY] * 0.5 : Max(([SALARY] * 0.5), 13897),0)' },
        { n:'HRA', f:'Formula Round(Min([SALARY]-([Basic]),([Basic])*0.4),0)' },
        { n:'Special Allowances', f:'Fixed Amount' },
        { tot:'Gross Salary (A)' },
        { sec:'Employee Contribution' },
        { n:'PT', f:'' },
        { n:'Employee EPF', f:'' },
        { tot:'Total (B)' },
        { big:'Net Payable (In Hand Salary)(A-B)' },
        { sec:'Company Employer Contribution' },
        { n:'Employer EPF', f:'' },
        { tot:'Total (C)' },
        { big:'Cost To Company (A+C)' }
      ]
    },

    /* --- work diary ------------------------------------------------------- */
    diary:{
      tiles:[
        { v:'0%', l:'Today Activities', d:'-100.00%', dir:'down', c:'--amber-500', cs:'--amber-50', ic:'target' },
        { v:'46.52%', l:'Last 7 days Activities', d:'+21.43%', dir:'up', c:'--mint-500', cs:'--mint-50', ic:'chart' },
        { v:'00 H : 00 M', l:'Today Work Diary Tracking', d:'-100.00%', dir:'down', c:'--brand-500', cs:'--brand-50', ic:'monitor' },
        { v:'255 H : 00 M', l:'Last 7 Days Work Diary Tracking', d:'-14.29%', dir:'down', c:'--grape-500', cs:'--grape-50', ic:'clock' }
      ],
      trend:[
        { d:'26 Jul, 26', v:0 }, { d:'27 Jul, 26', v:38 }, { d:'28 Jul, 26', v:41 },
        { d:'29 Jul, 26', v:52 }, { d:'30 Jul, 26', v:73 }, { d:'31 Jul, 26', v:78 }, { d:'01 Aug, 26', v:0 }
      ],
      best:[['Noah Davis',60.94,'#10b981'],['Ava wew',43.74,'#3b74ef'],['Olivia Parker',43.14,'#8b5cf6']],
      worst:[['Ethan Miller',39.77,'#f4566c'],['Pankesh Kumar',39.97,'#f59e0b'],['Olivia Parker',43.14,'#8b5cf6']],
      idle:[['Ethan Miller','07 H : 46 M'],['Pankesh Kumar','07 H : 12 M'],['Noah Davis','06 H : 58 M']],
      apps:[['Google Chrome',68,'#3b74ef'],['Visual Studio Code',54,'#8b5cf6'],['Slack',22,'#f59e0b'],['Figma',14,'#10b981'],['YouTube',9,'#f4566c']]
    },

    /* attendance calendar dots for Aug 2026 (day → colour var) */
    calDots:{ 1:'--coral-500', 2:'--brand-500', 9:'--brand-500', 15:'--sky-500', 22:'--brand-500' }
  };

  w.SW = { I, NAV, D };
})(window);
