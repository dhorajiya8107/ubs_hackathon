import React, { useState } from 'react';
import './CompanyList.css';

const CompanyList = ({ companies, onViewCompanyHRMS, onBackToInquiries }) => {
  const [searchText, setSearchText] = useState('');

  const filteredCompanies = companies.filter(c => 
    c.companyName.toLowerCase().includes(searchText.toLowerCase()) ||
    c.owner.toLowerCase().includes(searchText.toLowerCase()) ||
    c.orgId.toLowerCase().includes(searchText.toLowerCase())
  );
  const activeCompanies = companies.filter(company => company.status).length;
  const paidCompanies = companies.filter(company => company.isPaid).length;
  const activeEmployees = companies.reduce((total, company) => total + (Number(company.activeEmp) || 0), 0);

  return (
    <div className="company-list-page">
      {/* Top Bar Header */}
      <div className="company-header-bar">
        <div className="header-left">
          <div className="company-eyebrow">Requirement Gathering / Companies</div>
          <h2>Client companies</h2>
          <p>Manage converted organisations and open their HRMS workspace.</p>
        </div>
        <div className="header-filters">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input 
              type="text" 
              placeholder="Search company, owner or org ID"
              value={searchText} 
              onChange={e => setSearchText(e.target.value)} 
            />
          </div>
          
          <select className="filter-select primary-filter">
            <option>Active Company</option>
            <option>Inactive Company</option>
            <option>All</option>
          </select>

          <select className="filter-select">
            <option>Account Manager</option>
          </select>

          <select className="filter-select primary-filter">
            <option>All Company</option>
          </select>

          <select className="filter-select">
            <option>Partner</option>
          </select>

          <select className="filter-select">
            <option>Select Paid</option>
          </select>

          <select className="filter-select">
            <option>Select Product</option>
          </select>

          <button className="filter-badge-btn" title="Filters">
            Filters <span className="badge-count">1</span>
          </button>

          <button className="export-btn" title="Export">
            Export
          </button>
        </div>
      </div>

      <div className="overview-grid company-overview" aria-label="Company overview">
        <div className="overview-card blue"><span>Total companies</span><strong>{companies.length}</strong><small>Converted client accounts</small></div>
        <div className="overview-card green"><span>Active companies</span><strong>{activeCompanies}</strong><small>Currently enabled</small></div>
        <div className="overview-card violet"><span>Paid accounts</span><strong>{paidCompanies}</strong><small>Billing status confirmed</small></div>
        <div className="overview-card amber"><span>Active employees</span><strong>{activeEmployees}</strong><small>Across all organisations</small></div>
      </div>

      {/* Main Table */}
      <div className="company-table-container">
        <table className="company-table">
          <thead>
            <tr>
              <th>Company Name</th>
              <th>Billing Name</th>
              <th>Org Id</th>
              <th>Owner ⇕</th>
              <th>Stage</th>
              <th>Category</th>
              <th>MRR ⇕</th>
              <th>Active Emp ⇕</th>
              <th>Status</th>
              <th>Is Paid</th>
              <th>Auto Billing</th>
              <th>Payment Bar Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredCompanies.map(company => (
              <tr key={company.id}>
                <td className="company-name-cell">
                  <a 
                    href="#hrms" 
                    onClick={(e) => {
                      e.preventDefault();
                      onViewCompanyHRMS(company);
                    }}
                    title="Click to view HRMS platform"
                  >
                    {company.companyName}
                  </a>
                </td>
                <td>{company.billingName}</td>
                <td className="org-id-cell">{company.orgId}</td>
                <td>{company.owner}</td>
                <td>
                  <select className="stage-select" defaultValue={company.stage || 'Select Stage'}>
                    <option>Select Stage</option>
                    <option>Onboarding</option>
                    <option>Active</option>
                    <option>Trial</option>
                  </select>
                </td>
                <td className="category-cell">{company.category}</td>
                <td className="mrr-cell">{company.mrr}</td>
                <td className="emp-count-cell">{company.activeEmp}</td>
                <td>
                  <label className="toggle-switch">
                    <input type="checkbox" defaultChecked={company.status} />
                    <span className="slider round green"></span>
                  </label>
                </td>
                <td>
                  <label className="toggle-switch">
                    <input type="checkbox" defaultChecked={company.isPaid} />
                    <span className="slider round red"></span>
                  </label>
                </td>
                <td>
                  <label className="toggle-switch">
                    <input type="checkbox" defaultChecked={company.autoBilling} />
                    <span className="slider round red"></span>
                  </label>
                </td>
                <td>
                  <label className="toggle-switch">
                    <input type="checkbox" defaultChecked={company.paymentBarStatus} />
                    <span className="slider round red"></span>
                  </label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="company-pagination-footer">
        <div className="entries-per-page">
          <span>Entries</span>
          <select defaultValue="20">
            <option>20</option>
            <option>50</option>
            <option>100</option>
          </select>
        </div>
        <div className="pagination-controls">
          <button className="page-nav-btn">‹</button>
          <button className="page-num active">1</button>
          <button className="page-num">2</button>
          <button className="page-num">3</button>
          <span className="page-dots">...</span>
          <button className="page-num">44</button>
          <button className="page-num">45</button>
          <button className="page-num">46</button>
          <button className="page-nav-btn">›</button>
        </div>
      </div>
    </div>
  );
};

export default CompanyList;
