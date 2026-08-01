import React, { useEffect, useState } from 'react';
import InquiryList from './components/InquiryList';
import AddInquiryModal from './components/AddInquiryModal';
import SOPPolicyModal from './components/SOPPolicyModal';
import CreateOrganizationModal from './components/CreateOrganizationModal';
import PolicySheetModal from './components/PolicySheetModal';
import HRMSPlatformModal from './components/HRMSPlatformModal';
import CompanyList from './components/CompanyList';
import './App.css';
import './enhancements.css';

function App() {
  const query = new URLSearchParams(window.location.search);
  const embedded = query.get('embedded') === '1';
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingInquiry, setEditingInquiry] = useState(null);
  const [showSOPModal, setShowSOPModal] = useState(false);
  const [showCreateOrgModal, setShowCreateOrgModal] = useState(false);
  const [showPolicySheet, setShowPolicySheet] = useState(false);
  const [showHRMSModal, setShowHRMSModal] = useState(false);
  const [createdOrgData, setCreatedOrgData] = useState(null);
  const [currentSopChecks, setCurrentSopChecks] = useState({});
  const [isPolicyReadOnly, setIsPolicyReadOnly] = useState(false);
  const [pendingInquiry, setPendingInquiry] = useState(null);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [activeNav, setActiveNav] = useState(
    query.get('view') === 'companies' ? 'companies' : 'inquiries'
  ); // 'inquiries' | 'companies'
  const [inquiries, setInquiries] = useState(() => readStored('rg-sop-inquiries', getInitialInquiries));
  const [companies, setCompanies] = useState(() =>
    mergeContactedCompanies(readStored('rg-sop-companies', getInitialCompanies), inquiries)
  );
  // Full-page HRMS navigation: null = show normal app, object = show HRMS page
  const [hrmsPage, setHrmsPage] = useState(null);

  useEffect(() => {
    window.localStorage.setItem('rg-sop-inquiries', JSON.stringify(inquiries));
  }, [inquiries]);

  useEffect(() => {
    window.localStorage.setItem('rg-sop-companies', JSON.stringify(companies));
  }, [companies]);

  const handleAddClick = () => {
    setEditingInquiry(null);
    setShowAddModal(true);
  };

  const handleEdit = (inquiry) => {
    setEditingInquiry(inquiry);
    setShowAddModal(true);
  };

  const handleAddModalClose = () => {
    setShowAddModal(false);
    setEditingInquiry(null);
  };

  const handleAddModalSave = (formData, sopChecks) => {
    if (editingInquiry) {
      const updatedInquiry = {
        ...editingInquiry,
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        company: formData.companyName,
        email: formData.email,
        mobile: `${formData.phoneCode || ''}${formData.phoneNumber || ''}`,
        employees: formData.numberOfEmployees,
        country: formData.country,
        status: formData.status,
        industry: formData.industry,
        partner: formData.partner,
        extraDescEnabled: formData.extraDescEnabled || false,
        extraDescription: formData.extraDescription || '',
        sop: Boolean(sopChecks.shiftPolicy || sopChecks.attendancePolicy || sopChecks.leavePolicy),
        sopChecks,
        statusUpdatedOn: new Date().toLocaleString('en-GB', {
          day: '2-digit', month: '2-digit', year: 'numeric',
          hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
        }).replace(',', ''),
      };
      setInquiries(prev => prev.map(inquiry => inquiry.id === editingInquiry.id ? updatedInquiry : inquiry));
      if (updatedInquiry.status === 'Contacted') {
        setCompanies(current => mergeContactedCompanies(current, [updatedInquiry]));
      }
      setShowAddModal(false);
      setEditingInquiry(null);
      return;
    }
    const newInquiry = {
      id: inquiries.length + 1,
      name: `${formData.firstName} ${formData.lastName}`,
      company: formData.companyName,
      referralCode: '-',
      email: formData.email,
      mobile: `${formData.phoneCode}${formData.phoneNumber}`,
      employees: formData.numberOfEmployees,
      country: formData.country,
      inquiredOn: new Date().toLocaleString('en-GB', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
      }).replace(',', ''),
      status: formData.status,
      sop: sopChecks.shiftPolicy || sopChecks.attendancePolicy || sopChecks.leavePolicy,
      statusUpdatedBy: '',
      statusUpdatedOn: new Date().toLocaleString('en-GB', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
      }).replace(',', ''),
    };

    if (newInquiry.status === 'Contacted') {
      setCompanies(current => mergeContactedCompanies(current, [newInquiry]));
    }

    setPendingInquiry(newInquiry);
    setCurrentSopChecks(sopChecks);
    setIsPolicyReadOnly(false);
    setShowAddModal(false);

    if (sopChecks.shiftPolicy || sopChecks.attendancePolicy || sopChecks.leavePolicy) {
      setShowSOPModal(true);
    } else {
      setInquiries(prev => [newInquiry, ...prev]);
    }
  };

  const handleSOPModalClose = () => {
    setShowSOPModal(false);
    if (pendingInquiry) {
      setInquiries(prev => [pendingInquiry, ...prev]);
      setPendingInquiry(null);
    }
  };

  const handleSOPApply = (policySelections) => {
    setShowSOPModal(false);
    if (pendingInquiry) {
      setInquiries(prev => [{ ...pendingInquiry, sopPolicies: policySelections }, ...prev]);
      setPendingInquiry(null);
    }
  };

  const handleDelete = (id) => {
    setInquiries(prev => prev.filter(inq => inq.id !== id));
  };

  const handleStatusChange = (id, status) => {
    const currentInquiry = inquiries.find(inquiry => inquiry.id === id);
    if (!currentInquiry) return;
    const updatedInquiry = {
      ...currentInquiry,
      status,
      statusUpdatedOn: new Date().toLocaleString('en-GB', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
      }).replace(',', ''),
    };
    setInquiries(prev => prev.map(inquiry => inquiry.id === id ? updatedInquiry : inquiry));
    if (status === 'Contacted') {
      setCompanies(current => mergeContactedCompanies(current, [updatedInquiry]));
    }
  };

  const handleCreateOrg = (inquiry) => {
    setSelectedInquiry(inquiry);
    setShowCreateOrgModal(true);
  };

  const handleCreateOrgClose = () => {
    setShowCreateOrgModal(false);
    setSelectedInquiry(null);
  };

  const handleCreateOrgSubmit = (orgData) => {
    // Update inquiry status & save configured policies
    const updatedInquiries = inquiries.map(inq => {
      if (inq.id === selectedInquiry.id) {
        return {
          ...inq,
          sop: true,
          sopChecks: orgData.policies,
          status: 'Organization Created',
          orgData: orgData
        };
      }
      return inq;
    });
    setInquiries(updatedInquiries);

    // Add newly created company to Companies list
    const newCompany = {
      id: companies.length + 1,
      companyName: selectedInquiry.company,
      billingName: selectedInquiry.company,
      orgId: 'J0L' + Math.random().toString(36).substring(2, 9).toUpperCase(),
      owner: selectedInquiry.name,
      stage: 'Active',
      category: 'B',
      mrr: '₹9,440.00',
      activeEmp: 1,
      status: true,
      isPaid: true,
      autoBilling: false,
      paymentBarStatus: false,
      sopChecks: orgData.policies
    };
    setCompanies(prev => [newCompany, ...prev]);

    // Save created org data, close create modal, switch nav to companies & launch HRMS
    setCreatedOrgData(orgData);
    setShowCreateOrgModal(false);
    setActiveNav('companies');
    setShowHRMSModal(true);
  };

  const handleViewCompanyHRMS = (company) => {
    // Navigate to full HRMS page
    setHrmsPage({
      inquiry: {
        company: company.companyName,
        name: company.owner,
        sopChecks: company.sopChecks || { attendancePolicy: true, leavePolicy: true }
      },
      orgData: { policies: company.sopChecks || { attendancePolicy: true, leavePolicy: true } }
    });
  };

  const handleViewPolicy = (inquiry) => {
    // Determine the checks based on inquiry.sop boolean or stored properties
    const checks = inquiry.sopChecks || {
      attendancePolicy: inquiry.sop,
      leavePolicy: inquiry.sop
    };
    setCurrentSopChecks(checks);
    setIsPolicyReadOnly(true); // Non-editable View Mode
    setShowSOPModal(true);
  };

  const handleDownloadPolicy = (inquiry) => {
    setSelectedInquiry(inquiry);
    setShowPolicySheet(true);
  };

  // If HRMS page is active, render it as a full-screen page (replaces entire App layout)
  if (hrmsPage) {
    return (
      <HRMSPlatformModal
        inquiry={hrmsPage.inquiry}
        orgData={hrmsPage.orgData}
        onClose={() => setHrmsPage(null)}
      />
    );
  }

  return (
    <div className={`App ${embedded ? 'embedded' : ''}`}>
      {/* Sidebar Navigation */}
      {!embedded && <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">S</div>
          <div className="sidebar-logo-text">
            <h2>Superworks</h2>
            <p>Data Migration & Mapper</p>
          </div>
        </div>

        <nav className="sidebar-nav" style={{ display: "flex", flexDirection: "column" }}>
          <button
            className={`nav-btn ${activeNav === 'inquiries' ? 'active' : ''}`} style={{ padding: "10px 20px" }}
            onClick={() => setActiveNav('inquiries')}
          >
            📋 Inquiries
          </button>
          <button
            className={`nav-btn ${activeNav === 'companies' ? 'active' : ''}`} style={{ padding: "10px 20px" }}
            onClick={() => setActiveNav('companies')}
          >
            🏢 Companies
          </button>
        </nav>
      </aside>}

      {/* Main Content */}
      <main className="main-content">
        {activeNav === 'inquiries' ? (
          <InquiryList
            inquiries={inquiries}
            onAddClick={handleAddClick}
            onDelete={handleDelete}
            onEdit={handleEdit}
            onStatusChange={handleStatusChange}
            onCreateOrg={handleCreateOrg}
            onView={handleViewPolicy}
            onDownload={handleDownloadPolicy}
          />
        ) : (
          <CompanyList
            companies={companies}
            onViewCompanyHRMS={handleViewCompanyHRMS}
            onBackToInquiries={() => setActiveNav('inquiries')}
          />
        )}
      </main>

      {/* Add Inquiry Modal */}
      {showAddModal && (
        <AddInquiryModal
          onClose={handleAddModalClose}
          onSave={handleAddModalSave}
          mode={editingInquiry ? 'edit' : 'add'}
          initialData={editingInquiry ? inquiryToForm(editingInquiry) : undefined}
          initialSopChecks={editingInquiry?.sopChecks || (editingInquiry?.sop ? { attendancePolicy: true, leavePolicy: true } : undefined)}
        />
      )}

      {/* SOP Policy Modal */}
      {showSOPModal && (
        <SOPPolicyModal
          onClose={handleSOPModalClose}
          onApply={handleSOPApply}
          selectedSops={currentSopChecks}
          isReadOnly={isPolicyReadOnly}
        />
      )}

      {/* Create Organization Modal */}
      {showCreateOrgModal && selectedInquiry && (
        <CreateOrganizationModal
          inquiry={selectedInquiry}
          onClose={handleCreateOrgClose}
          onCreate={handleCreateOrgSubmit}
        />
      )}

      {/* Policy Sheet Visual Modal */}
      {showPolicySheet && selectedInquiry && (
        <PolicySheetModal
          inquiry={selectedInquiry}
          onClose={() => {
            setShowPolicySheet(false);
            setSelectedInquiry(null);
          }}
        />
      )}

      {/* HRMS Platform View — triggered after org creation (full page) */}
      {showHRMSModal && selectedInquiry && (
        <HRMSPlatformModal
          inquiry={selectedInquiry}
          orgData={createdOrgData}
          onClose={() => {
            setShowHRMSModal(false);
            setSelectedInquiry(null);
          }}
        />
      )}
    </div>
  );
}

function getInitialInquiries() {
  return [
    {
      id: 1, name: 'Kartik Desai', company: 'Test Billing', referralCode: '-',
      email: 'kartik.desai07@yopmail.c...', mobile: '+91-9924716470',
      employees: '1-5', country: 'India', inquiredOn: '27-07-2026 04:44:26 PM',
      status: 'New', sop: true, statusUpdatedBy: 'Jignesh Tejani', statusUpdatedOn: '01-08-2026 10:37:10 AM',
    },
    {
      id: 2, name: 'Vidya Patel', company: 'ZenByte', referralCode: '-',
      email: 'vidya.patel@yopmail.com', mobile: '+44-',
      employees: '1-5', country: 'United Kingdom', inquiredOn: '09-07-2026 02:00:50 PM',
      status: 'New', sop: false, statusUpdatedBy: '', statusUpdatedOn: '09-07-2026 02:01:09 PM',
    },
    {
      id: 3, name: 'Vidya Patel', company: 'PixelForge', referralCode: '-',
      email: 'vidya.patel@yopmail.com', mobile: '+1-',
      employees: '1-5', country: 'Canada', inquiredOn: '09-07-2026 01:55:32 PM',
      status: 'New', sop: false, statusUpdatedBy: '', statusUpdatedOn: '09-07-2026 01:55:56 PM',
    },
    {
      id: 4, name: 'Vidya Patel', company: 'FusionStack Solutions', referralCode: '-',
      email: 'vidya.patel@yopmail.com', mobile: '+54-',
      employees: '1-5', country: 'Argentina', inquiredOn: '06-07-2026 12:12:25 PM',
      status: 'New', sop: true, statusUpdatedBy: '', statusUpdatedOn: '06-07-2026 12:12:52 PM',
    },
    {
      id: 5, name: 'Vidya Patel', company: 'ApexByte Technologies', referralCode: '-',
      email: 'vidya.patel@yopmail.com', mobile: '+49-',
      employees: '1-5', country: 'Germany', inquiredOn: '06-07-2026 11:06:58 AM',
      status: 'New', sop: false, statusUpdatedBy: '', statusUpdatedOn: '06-07-2026 11:07:26 AM',
    },
    {
      id: 6, name: 'Vidya Patel', company: 'InfiCore Technologies', referralCode: '-',
      email: 'vidya.patel@yopmail.com', mobile: '+20-',
      employees: '1-5', country: 'Egypt', inquiredOn: '06-07-2026 10:53:38 AM',
      status: 'New', sop: false, statusUpdatedBy: '', statusUpdatedOn: '06-07-2026 10:53:58 AM',
    },
    {
      id: 7, name: 'Yashvi Moradiya', company: 'CodeVista', referralCode: '-',
      email: 'yashvi.moradiya@yopmai...', mobile: '+1-',
      employees: '1-5', country: 'Canada', inquiredOn: '03-07-2026 04:38:52 PM',
      status: 'New', sop: true, statusUpdatedBy: '', statusUpdatedOn: '03-07-2026 04:39:20 PM',
    },
    {
      id: 8, name: 'Yashvi Moradiya', company: 'CodeVista', referralCode: '-',
      email: 'yashvi.moradiya@yopmai...', mobile: '+1-',
      employees: '1-5', country: 'Canada', inquiredOn: '03-07-2026 04:37:42 PM',
      status: 'New', sop: false, statusUpdatedBy: '', statusUpdatedOn: '03-07-2026 04:37:54 PM',
    },
    {
      id: 9, name: 'Bhavishya Prajapat', company: 'Bhavishya InfoTech', referralCode: '-',
      email: 'bhavishya.prajapat@ynp...', mobile: '+91-5464654654654',
      employees: '1-5', country: 'India', inquiredOn: '03-07-2026 03:32:33 PM',
      status: 'New', sop: false, statusUpdatedBy: '', statusUpdatedOn: '03-07-2026 03:32:54 PM',
    },
    {
      id: 10, name: 'Dev Darji', company: 'Cloud Solution', referralCode: '-',
      email: 'yashvi.moradiya@yopmai...', mobile: '+355-1236547896',
      employees: '1-5', country: 'Albania', inquiredOn: '03-07-2026 03:30:37 PM',
      status: 'New', sop: true, statusUpdatedBy: '', statusUpdatedOn: '03-07-2026 03:31:27 PM',
    },
    {
      id: 11, name: 'Payal Work', company: 'Codux Digital', referralCode: '-',
      email: 'devhr@yopmail.com', mobile: '+355-54645645',
      employees: '1-5', country: 'Albania', inquiredOn: '03-07-2026 03:20:17 PM',
      status: 'New', sop: false, statusUpdatedBy: 'Jignesh Tejani', statusUpdatedOn: '03-07-2026 03:24:31 PM',
    },
    {
      id: 12, name: 'Payal Work', company: 'Codux Digital', referralCode: '-',
      email: 'saafa@yopmail.com', mobile: '+355-54645645',
      employees: '1-5', country: 'Albania', inquiredOn: '03-07-2026 03:20:03 PM',
      status: 'New', sop: false, statusUpdatedBy: '', statusUpdatedOn: '03-07-2026 03:20:03 PM',
    },
    {
      id: 13, name: 'Raees Pinjari', company: 'BluePixel Solutions', referralCode: '-',
      email: 'raees.pinjari@superworks...', mobile: '+1-423423423',
      employees: '1-5', country: 'Canada', inquiredOn: '03-07-2026 01:34:33 PM',
      status: 'New', sop: true, statusUpdatedBy: '', statusUpdatedOn: '03-07-2026 01:40:02 PM',
    },
  ];
}

function getInitialCompanies() {
  return [
    {
      id: 1, companyName: 'Test Billing', billingName: 'Test Billing',
      orgId: 'J0LN1234AB', owner: 'Kartik Desai',
      stage: 'Active', category: 'B', mrr: '₹9,440.00',
      activeEmp: 6, status: true, isPaid: true,
      autoBilling: false, paymentBarStatus: false,
      sopChecks: { attendancePolicy: true, leavePolicy: true },
    },
    {
      id: 2, companyName: 'ZenByte', billingName: 'ZenByte Pvt Ltd',
      orgId: 'J0LZ5678CD', owner: 'Vidya Patel',
      stage: 'Trial', category: 'A', mrr: '₹0.00',
      activeEmp: 3, status: true, isPaid: false,
      autoBilling: false, paymentBarStatus: false,
      sopChecks: { attendancePolicy: false, leavePolicy: false },
    },
    {
      id: 3, companyName: 'PixelForge', billingName: 'PixelForge Inc',
      orgId: 'J0LP9012EF', owner: 'Vidya Patel',
      stage: 'Active', category: 'C', mrr: '₹5,200.00',
      activeEmp: 12, status: true, isPaid: true,
      autoBilling: true, paymentBarStatus: false,
      sopChecks: { attendancePolicy: true, leavePolicy: false },
    },
    {
      id: 4, companyName: 'FusionStack Solutions', billingName: 'FusionStack Pvt Ltd',
      orgId: 'J0LF3456GH', owner: 'Vidya Patel',
      stage: 'Active', category: 'A', mrr: '₹18,800.00',
      activeEmp: 25, status: true, isPaid: true,
      autoBilling: true, paymentBarStatus: false,
      sopChecks: { attendancePolicy: true, leavePolicy: true },
    },
    {
      id: 5, companyName: 'ApexByte Technologies', billingName: 'ApexByte Tech GmbH',
      orgId: 'J0LA7890IJ', owner: 'Vidya Patel',
      stage: 'Inactive', category: 'B', mrr: '₹0.00',
      activeEmp: 0, status: false, isPaid: false,
      autoBilling: false, paymentBarStatus: true,
      sopChecks: { attendancePolicy: false, leavePolicy: false },
    },
    {
      id: 6, companyName: 'CodeVista', billingName: 'CodeVista Corp',
      orgId: 'J0LC2345KL', owner: 'Yashvi Moradiya',
      stage: 'Active', category: 'A', mrr: '₹12,600.00',
      activeEmp: 18, status: true, isPaid: true,
      autoBilling: false, paymentBarStatus: false,
      sopChecks: { attendancePolicy: true, leavePolicy: true },
    },
    {
      id: 7, companyName: 'BluePixel Solutions', billingName: 'BluePixel Solutions Ltd',
      orgId: 'J0LB6789MN', owner: 'Raees Pinjari',
      stage: 'Trial', category: 'C', mrr: '₹0.00',
      activeEmp: 2, status: true, isPaid: false,
      autoBilling: false, paymentBarStatus: false,
      sopChecks: { attendancePolicy: true, leavePolicy: false },
    },
    {
      id: 8, companyName: 'Cloud Solution', billingName: 'Cloud Solution LLC',
      orgId: 'J0LCL1234OP', owner: 'Dev Darji',
      stage: 'Active', category: 'B', mrr: '₹7,300.00',
      activeEmp: 9, status: true, isPaid: true,
      autoBilling: true, paymentBarStatus: false,
      sopChecks: { attendancePolicy: true, leavePolicy: true },
    },
  ];
}

export default App;

function readStored(key, fallback) {
  try {
    const value = JSON.parse(window.localStorage.getItem(key) || 'null');
    return Array.isArray(value) ? value : fallback();
  } catch {
    return fallback();
  }
}

function inquiryToForm(inquiry) {
  const names = String(inquiry.name || '').trim().split(/\s+/);
  const mobile = String(inquiry.mobile || '');
  const phoneMatch = mobile.match(/^(\+\d{1,3})(.*)$/);
  return {
    companyName: inquiry.company || '',
    firstName: names.shift() || '',
    lastName: names.join(' '),
    email: inquiry.email || '',
    phoneCode: phoneMatch?.[1] || '+91',
    phoneNumber: phoneMatch?.[2]?.replace(/^-/, '') || mobile,
    numberOfEmployees: inquiry.employees || '1-5',
    country: inquiry.country || '',
    industry: inquiry.industry || '',
    status: inquiry.status || 'New',
    partner: inquiry.partner || 'Partner',
    extraDescEnabled: inquiry.extraDescEnabled || false,
    extraDescription: inquiry.extraDescription || '',
  };
}

function companyFromContactedInquiry(inquiry, id) {
  return {
    id,
    sourceInquiryId: inquiry.id,
    companyName: inquiry.company,
    billingName: inquiry.company,
    orgId: `RG${String(inquiry.id).padStart(8, '0')}`,
    owner: inquiry.name,
    stage: 'Select Stage',
    category: '-',
    mrr: '₹0.00',
    activeEmp: 0,
    status: true,
    isPaid: false,
    autoBilling: false,
    paymentBarStatus: false,
    sopChecks: inquiry.sopChecks || {},
  };
}

function mergeContactedCompanies(companies, inquiries) {
  const result = [...companies];
  const knownInquiryIds = new Set(result.map(company => company.sourceInquiryId).filter(Boolean));
  const knownNames = new Set(result.map(company => company.companyName.trim().toLowerCase()));
  let nextId = result.reduce((highest, company) => Math.max(highest, Number(company.id) || 0), 0);

  inquiries.forEach(inquiry => {
    const companyName = inquiry.company?.trim();
    if (inquiry.status !== 'Contacted' || !companyName) return;
    if (knownInquiryIds.has(inquiry.id) || knownNames.has(companyName.toLowerCase())) return;
    nextId += 1;
    result.unshift(companyFromContactedInquiry(inquiry, nextId));
    knownInquiryIds.add(inquiry.id);
    knownNames.add(companyName.toLowerCase());
  });
  return result;
}
