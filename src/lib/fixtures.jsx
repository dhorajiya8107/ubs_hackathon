/**
 * Demo fixtures — dummy data authored for this prototype. No production or real
 * customer data anywhere, and no third-party product is named.
 *
 * Each file carries the columns the real templates mark as required, so the only
 * validation errors that surface are the ones deliberately planted:
 *   · a department that is not in the org's master list (HTML-encoded)
 *   · a duplicate work email
 *   · an impossible joining date (31 Feb)
 *   · a row with no employee number
 */

const LEGACY_HEADERS =
  'Employee Number,Full Name,Gender,Date Of Birth,Date Of Joining,Department,Designation,' +
  'Location,Official Email,Mobile,Company,Legal Entity,Employment Status,Aadhaar Number,' +
  'PAN,Active,Payroll Type,Default Policy,Previous Salary,Increment %,New Salary,' +
  'Pay Frequency,Salary Mode,Tax Regime,Comp Start Date,Comp End Date,ESIC,ESIC Number,' +
  'EPF,PF Number,UAN Number,Source of Hire';

const legacyRow = (id, name, g, dob, doj, dept, desig, loc, email, mob, aadhaar, pan, prev, inc, next_) => {
  const tail = id ? id.slice(-4) : '0000';
  return [
    id, name, g, dob, doj, dept, desig, loc, email, mob,
    'Acme Industries Pvt Ltd', 'Acme Industries Pvt Ltd', 'Confirmed', aadhaar, pan,
    'True', 'REGULAR', 'YES', prev, inc, next_,
    'Monthly', 'Bank', 'NEW', '01-04-2025', '31-03-2026',
    'YES', `31000${tail}`, 'YES', `GJ/AHD/12345/${tail}`, `1012345678${tail.slice(-2)}`,
    'Referral',
  ].join(',');
};

export const FIXTURES = [
  {
    id: 'legacy',
    label: 'Legacy HRMS export',
    fileName: 'legacy_hrms_employee_master.csv',
    note: '10 rows · 32 columns · feeds all 3 templates · 4 planted defects',
    csv: [
      LEGACY_HEADERS,
      legacyRow('LH-1042','Priya S Nair','F','04-Aug-1994','12-Apr-2023','Engineering','Senior Engineer','Ahmedabad','priya.nair@acme.test','+91 98765 43210','412345678901','ABCPN1234D','1150000','8.7','1250000'),
      legacyRow('LH-1043','Arjun Mehta','M','19-Jan-1990','03-Jan-2022','Sales &amp; Mktg','Account Manager','Mumbai','arjun.mehta@acme.test','+91 98765 43211','412345678902','ABCPM5678E','900000','8.9','980000'),
      legacyRow('LH-1044','Kavya Reddy','F','27-Mar-1996','21-Jun-2023','Human Resources','HR Executive','Bengaluru','kavya.reddy@acme.test','+91 98765 43212','412345678903','ABCPR9012F','660000','9.1','720000'),
      legacyRow('LH-1045','Rahul Desai','M','11-Nov-1988','15-Feb-2021','Finance','Analyst','Ahmedabad','rahul.desai@acme.test','+91 98765 43213','412345678904','ABCPD3456G','780000','7.7','840000'),
      legacyRow('LH-1046','Sneha Iyer','F','02-Jul-1991','08-Sep-2022','Sales &amp; Mktg','Account Manager','Mumbai','sneha.iyer@acme.test','+91 98765 43214','412345678905','ABCPI7890H','840000','8.3','910000'),
      legacyRow('LH-1047','Vikram Joshi','M','23-May-1985','30-Nov-2023','Operations','Team Lead','Remote','vikram.joshi@acme.test','+91 98765 43215','412345678906','ABCPJ2345I','1010000','8.9','1100000'),
      // planted: reuses row 2's work email
      legacyRow('LH-1048','Ananya Bose','F','14-Dec-1997','17-Mar-2024','Engineering','Engineer','Bengaluru','priya.nair@acme.test','+91 98765 43216','412345678907','ABCPB6789J','640000','7.8','690000'),
      // planted: 31 February does not exist
      legacyRow('LH-1049','Manish Kulkarni','M','09-Sep-1993','31-Feb-2023','Engineering','Engineer','Ahmedabad','manish.k@acme.test','+91 98765 43217','412345678908','ABCPK0123K','700000','8.6','760000'),
      // planted: no employee number
      legacyRow('','Deepa Menon','F','30-Apr-1987','05-Jul-2022','Operations','Analyst','Mumbai','deepa.menon@acme.test','+91 98765 43218','412345678909','ABCPM4567L','740000','8.1','800000'),
      legacyRow('LH-1051','Rohit Sharma','M','16-Feb-1992','19-Oct-2023','Engineering','Senior Engineer','Remote','rohit.sharma@acme.test','+91 98765 43219','412345678910','ABCPS8901M','1220000','8.2','1320000'),
    ].join('\n'),
  },

  {
    id: 'payroll',
    label: 'Payroll Suite export',
    fileName: 'payroll_suite_employee_master.csv',
    note: '5 rows · different headers, same data · clean',
    csv: `Employee No,Emp Name,Gender,DOB,Date of Joining,Department,Designation,Work Location,Email ID,Mobile No,Company,Legal Entity,Employment Status,Aadhaar No,PAN No,Active,Payroll Type,Default Policy,Prev Gross,Hike %,Gross,Pay Frequency,Salary Mode,Tax Regime,Effective From,Effective To,ESIC,ESIC No,EPF,PF No,UAN No,Grade
PS-001,Nikhil Barot,Male,12/03/1990,01/04/2021,Engineering,Engineer,Ahmedabad,nikhil.barot@acme.test,9876500001,Acme Industries Pvt Ltd,Acme Industries Pvt Ltd,Confirmed,512345678901,AAAPB1234A,True,REGULAR,YES,660000,9.1,720000,Monthly,Bank,OLD,01-04-2025,31-03-2026,YES,3100010001,YES,GJ/AHD/12345/001,101234500001,G3
PS-002,Meera Shah,Female,25/07/1993,15/08/2022,Finance,Analyst,Mumbai,meera.shah@acme.test,9876500002,Acme Industries Pvt Ltd,Acme Industries Pvt Ltd,Confirmed,512345678902,AAAPS5678B,True,REGULAR,YES,750000,8.0,810000,Monthly,Bank,NEW,01-04-2025,31-03-2026,YES,3100010002,YES,MH/MUM/54321/002,101234500002,G3
PS-003,Kunal Trivedi,Male,03/12/1988,20/01/2020,Operations,Team Lead,Ahmedabad,kunal.trivedi@acme.test,9876500003,Acme Industries Pvt Ltd,Acme Industries Pvt Ltd,Confirmed,512345678903,AAAPT9012C,True,REGULAR,YES,1060000,8.5,1150000,Monthly,Bank,NEW,01-04-2025,31-03-2026,YES,3100010003,YES,GJ/AHD/12345/003,101234500003,G4
PS-004,Ritu Pandya,Female,08/09/1995,10/06/2023,Human Resources,HR Executive,Bengaluru,ritu.pandya@acme.test,9876500004,Acme Industries Pvt Ltd,Acme Industries Pvt Ltd,Probation,512345678904,AAAPP3456D,True,REGULAR,YES,630000,9.5,690000,Monthly,Bank,NEW,01-04-2025,31-03-2026,YES,3100010004,YES,KA/BLR/98765/004,101234500004,G2
PS-005,Sagar Bhatt,Male,17/05/1991,05/03/2021,Engineering,Senior Engineer,Remote,sagar.bhatt@acme.test,9876500005,Acme Industries Pvt Ltd,Acme Industries Pvt Ltd,Confirmed,512345678905,AAAPB7890E,True,REGULAR,YES,1180000,8.5,1280000,Monthly,Bank,OLD,01-04-2025,31-03-2026,YES,3100010005,YES,GJ/AHD/12345/005,101234500005,G4`,
  },

  {
    id: 'messy',
    label: 'Hand-maintained sheet',
    fileName: 'employees_final_v3_FINAL.csv',
    note: 'Unknown source · title banner · misleading headers · inference only',
    csv: `Acme Industries Pvt Ltd,,,,,,,,,,,,,,,,,,,
Employee Master Sheet - updated Mar 2026,,,,,,,,,,,,,,,,,,,
,,,,,,,,,,,,,,,,,,,
Emp Code,Name of Employee,M/F,Born On,Joined On,Location,Role,Company Email,Contact,Company,Legal Entity,Status,UID,PAN,Active,Payroll Type,Default Policy,Old CTC,Hike,New CTC
ACM-01,Harsh Patel,M,21-06-1993,05-01-2022,Engineering,Engineer,harsh.patel@acme.test,98765 11111,Acme Industries Pvt Ltd,Acme Industries Pvt Ltd,Confirmed,612345678901,AACPP1234A,True,REGULAR,YES,620000,9.6,680000
ACM-02,Nidhi Sharma,F,14-02-1992,18-06-2021,Finance,Analyst,nidhi.sharma@acme.test,98765 11112,Acme Industries Pvt Ltd,Acme Industries Pvt Ltd,Confirmed,612345678902,AACPS5678B,True,REGULAR,YES,730000,8.2,790000
ACM-03,Kiran Rao,F,30-09-1990,22-11-2023,Operations,Team Lead,kiran.rao@acme.test,98765 11113,Acme Industries Pvt Ltd,Acme Industries Pvt Ltd,Confirmed,612345678903,AACPR9012C,True,REGULAR,YES,1030000,8.7,1120000
ACM-04,Devang Mehta,M,08-11-1987,09-02-2020,Engineering,Senior Engineer,devang.mehta@acme.test,98765 11114,Acme Industries Pvt Ltd,Acme Industries Pvt Ltd,Confirmed,612345678904,AACPM3456D,True,REGULAR,YES,1240000,8.1,1340000
ACM-05,Pooja Nair,F,03-04-1996,14-08-2022,Human Resources,HR Executive,pooja.nair@acme.test,98765 11115,Acme Industries Pvt Ltd,Acme Industries Pvt Ltd,Probation,612345678905,AACPN7890E,True,REGULAR,YES,650000,9.2,710000
ACM-06,Rajat Singh,M,25-12-1994,30-03-2024,Sales & Marketing,Account Manager,rajat.singh@acme.test,98765 11116,Acme Industries Pvt Ltd,Acme Industries Pvt Ltd,Confirmed,612345678906,AACPS0123F,True,REGULAR,YES,810000,8.6,880000
Total,,,,,,,,,,,,,,,,,,,`,
  },
];

export const FIXTURE_NOTES = {
  legacy: [
    'HTML-encoded "Sales &amp; Mktg" — decoded before matching, then still not in the org list.',
    "One row reuses another row's work email.",
    'One row has an impossible joining date (31 Feb).',
    'One row has no employee number.',
    'One file feeds all three templates — Employee, Compensation and Statutory.',
  ],
  payroll: [
    'Clean data — shows a second stored profile matching a different source system.',
    'Numeric dates in DD/MM/YYYY, resolved once per column rather than per row.',
  ],
  messy: [
    'Header row is row 4, not row 1 — three banner rows above it.',
    'A "Total" summary row at the bottom that must not be imported.',
    'The column called "Location" actually contains department names.',
    'No stored profile matches — every column is mapped by inference.',
  ],
};

export function fixtureById(id) {
  return FIXTURES.find((f) => f.id === id);
}
