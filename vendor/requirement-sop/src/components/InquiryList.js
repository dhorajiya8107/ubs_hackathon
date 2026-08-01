import React, { useState } from 'react';
import './InquiryList.css';

const InquiryList = ({ inquiries, onAddClick, onDelete, onEdit, onStatusChange, onCreateOrg, onView, onDownload }) => {
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage] = useState(20);


  // Filter inquiries by search
  const filteredInquiries = inquiries.filter(inq =>
    inq.name.toLowerCase().includes(searchText.toLowerCase()) ||
    inq.company.toLowerCase().includes(searchText.toLowerCase()) ||
    inq.email.toLowerCase().includes(searchText.toLowerCase())
  );

  const totalPages = Math.ceil(filteredInquiries.length / entriesPerPage) || 1;
  const startIdx = (currentPage - 1) * entriesPerPage;
  const paginatedInquiries = filteredInquiries.slice(startIdx, startIdx + entriesPerPage);
  const activeSopCount = inquiries.filter(inquiry => inquiry.sop).length;
  const newCount = inquiries.filter(inquiry => inquiry.status === 'New').length;
  const organisationReadyCount = inquiries.filter(inquiry => inquiry.sop && inquiry.company).length;

  const renderPageButtons = () => {
    const pages = [];
    const maxVisible = 5;

    pages.push(
      <button key="prev" className="page-btn" disabled={currentPage === 1}
        onClick={() => setCurrentPage(p => p - 1)}>
        ‹
      </button>
    );

    for (let i = 1; i <= Math.min(maxVisible, totalPages); i++) {
      pages.push(
        <button key={i} className={`page-btn ${currentPage === i ? 'active' : ''}`}
          onClick={() => setCurrentPage(i)}>
          {i}
        </button>
      );
    }

    if (totalPages > maxVisible) {
      pages.push(<span key="dots" className="page-dots">...</span>);
      for (let i = totalPages - 1; i <= totalPages; i++) {
        pages.push(
          <button key={i} className={`page-btn ${currentPage === i ? 'active' : ''}`}
            onClick={() => setCurrentPage(i)}>
            {i}
          </button>
        );
      }
    }

    pages.push(
      <button key="next" className="page-btn" disabled={currentPage === totalPages}
        onClick={() => setCurrentPage(p => p + 1)}>
        ›
      </button>
    );

    return pages;
  };

  return (
    <div className="inquiry-page">
      {/* Header */}
      <div className="inquiry-header">
        <div className="inquiry-breadcrumb">Requirement Gathering / Inquiries</div>
        <div className="inquiry-title-row">
          <div className="inquiry-title-left">
            <span className="inquiry-count">{filteredInquiries.length}</span>
            <div><h1>Client inquiries</h1><p>Capture requirements, select an SOP and move each client towards onboarding.</p></div>
          </div>
          <div className="inquiry-filters">
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search name, company or email"
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
              />
            </div>
            <select className="filter-select">
              <option>All Company</option>
            </select>
            <select className="filter-select-default">
              <option>Partner</option>
            </select>
            <select className="status-filter">
              <option>New</option>
              <option>In Progress</option>
              <option>Contacted</option>
              <option>Closed</option>
            </select>
            <button className="add-btn" onClick={onAddClick} title="Add Inquiry">
              <span>+</span> Add inquiry
            </button>
          </div>
        </div>
      </div>

      <div className="overview-grid" aria-label="Inquiry overview">
        <div className="overview-card blue"><span>Total inquiries</span><strong>{inquiries.length}</strong><small>All captured client requests</small></div>
        <div className="overview-card green"><span>SOP assigned</span><strong>{activeSopCount}</strong><small>Ready for standardised delivery</small></div>
        <div className="overview-card amber"><span>New inquiries</span><strong>{newCount}</strong><small>Waiting for first action</small></div>
        <div className="overview-card violet"><span>Organisation ready</span><strong>{organisationReadyCount}</strong><small>Company and SOP available</small></div>
      </div>

      {/* Table */}
      <div className="inquiry-table-container">
        <table className="inquiry-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Company Name</th>
              <th>Referral Code</th>
              <th>Email</th>
              <th>Mobile Number</th>
              <th>Number Of Employees</th>
              <th>Country</th>
              <th>Inquired On</th>
              <th>Status</th>
              <th>SOP</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {paginatedInquiries.map(inquiry => (
              <tr key={inquiry.id}>
                <td className="name-cell">{inquiry.name}</td>
                <td>{inquiry.company}</td>
                <td>{inquiry.referralCode}</td>
                <td className="email-cell" title={inquiry.email}>{inquiry.email}</td>
                <td>{inquiry.mobile}</td>
                <td>{inquiry.employees}</td>
                <td>{inquiry.country}</td>
                <td className="date-cell">{inquiry.inquiredOn}</td>
                <td>
                  <select
                    className="status-select-cell"
                    value={inquiry.status}
                    onChange={(event) => onStatusChange(inquiry.id, event.target.value)}
                  >
                    <option>New</option>
                    <option>In Progress</option>
                    <option>Contacted</option>
                    <option>Closed</option>
                  </select>
                </td>
                <td>
                  <span className={`sop-badge ${inquiry.sop ? 'active' : 'inactive'}`}>
                    <span className={`sop-dot ${inquiry.sop ? 'active' : 'inactive'}`}></span>
                    {inquiry.sop ? 'Active' : 'None'}
                  </span>
                </td>
                <td className="action-cell">
                  <div className="action-dots">
                    <button className="action-btn" title="More actions">•••</button>
                  </div>
                  <div className="action-icons">
                    <button className="action-icon-btn edit" title="Edit inquiry" onClick={() => onEdit(inquiry)}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                      </svg>
                    </button>
                    <button
                      className="action-icon-btn delete"
                      title="Delete"
                      onClick={() => onDelete(inquiry.id)}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        <line x1="10" y1="11" x2="10" y2="17"></line>
                        <line x1="14" y1="11" x2="14" y2="17"></line>
                      </svg>
                    </button>
                    <button
                      className="action-icon-btn create-org"
                      title="Create Organization"
                      onClick={() => onCreateOrg(inquiry)}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
                        <line x1="9" y1="6" x2="9" y2="6.01" />
                        <line x1="15" y1="6" x2="15" y2="6.01" />
                        <line x1="9" y1="10" x2="9" y2="10.01" />
                        <line x1="15" y1="10" x2="15" y2="10.01" />
                        <line x1="9" y1="14" x2="9" y2="14.01" />
                        <line x1="15" y1="14" x2="15" y2="14.01" />
                        <line x1="9" y1="18" x2="15" y2="18" />
                      </svg>
                    </button>
                    <button
                      className="action-icon-btn view"
                      title="View Policy"
                      onClick={() => onView(inquiry)}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>
                    <button
                      className="action-icon-btn download"
                      title="Download Policy"
                      onClick={() => onDownload(inquiry)}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="inquiry-pagination">
        <div className="pagination-info">
          Entries
          <select className="entries-select" defaultValue="20">
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
          </select>
        </div>
        {renderPageButtons()}
      </div>
    </div>
  );
};

export default InquiryList;
