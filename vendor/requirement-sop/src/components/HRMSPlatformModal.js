import React, { useState } from 'react';
import './HRMSPlatformModal.css';

const HRMSPlatformModal = ({ inquiry, orgData, onClose }) => {
  const policies = orgData?.policies || inquiry?.sopChecks || { attendancePolicy: true, leavePolicy: true };
  
  // Default active tab based on what was checked
  const initialTab = policies.leavePolicy ? 'leave' : (policies.attendancePolicy ? 'attendance' : 'leave');
  const [activeTab, setActiveTab] = useState(initialTab);

  return (
    <div className="hrms-full-page">
      <div className="hrms-window">
        {/* Top Navbar */}
        <header className="hrms-navbar">
          <div className="hrms-nav-left">
            <div className="hrms-logo">
              <span className="logo-icon">S</span>
              <span className="logo-text">Superworks</span>
            </div>
            <div className="hrms-search">
              <span className="search-icon">🔍</span>
              <input type="text" placeholder="Search for Menu & Employees..." readOnly />
            </div>
          </div>
          <div className="hrms-nav-right">
            <div className="nav-badge-company">{inquiry?.company || 'Test Billing'}</div>
            <button className="nav-icon-btn">⚠️</button>
            <button className="nav-icon-btn">⛶</button>
            <button className="nav-icon-btn">👤</button>
            <button className="nav-icon-btn">🔔</button>
            <button className="hrms-exit-btn" onClick={onClose} title="Back to Inquiries">
              ⬅ Back to Mapper
            </button>
          </div>
        </header>

        <div className="hrms-body">
          {/* Left Sidebar */}
          <aside className="hrms-sidebar">
            <div className="sidebar-group-title">MAIN MENU</div>
            <div className="sidebar-item">📊 Expense</div>
            <div className="sidebar-item">👥 Referrals</div>
            <div className="sidebar-item">💼 Budget</div>
            <div className="sidebar-item">📄 Contracts</div>
            <div className="sidebar-item">📈 Productivity</div>
            <div className="sidebar-item">🏆 Performance</div>
            <div className="sidebar-item">⚡ Automation</div>
            <div className="sidebar-item">📉 Reports</div>
            <div className="sidebar-item">📥 Import Data</div>

            <div className="sidebar-group-title mt-md">SETTINGS</div>
            <div className="sidebar-item active-parent">
              <span>⚙️ Settings</span>
              <span className="arrow">▲</span>
            </div>
            <div className="sidebar-sub-menu">
              <div className="sidebar-sub-item">General Settings</div>
              <div className="sidebar-sub-item">Notification Settings</div>
              <div className="sidebar-sub-item">Employee Fields</div>
              <div className="sidebar-sub-item">Employee Configuration</div>
              <div className="sidebar-sub-item">Minimum Wages</div>
              
              {policies.attendancePolicy && (
                <div 
                  className={`sidebar-sub-item ${activeTab === 'attendance' ? 'active' : ''}`}
                  onClick={() => setActiveTab('attendance')}
                >
                  Attendance Policy <span className="auto-tag">Auto Created</span>
                </div>
              )}

              <div className="sidebar-sub-item">Route Map Settings</div>
              <div className="sidebar-sub-item">Overtime Policy</div>

              {policies.leavePolicy && (
                <div 
                  className={`sidebar-sub-item ${activeTab === 'leave' ? 'active' : ''}`}
                  onClick={() => setActiveTab('leave')}
                >
                  Leave Policy <span className="auto-tag">Auto Created</span>
                </div>
              )}

              <div className="sidebar-sub-item">Holidays Policy</div>
              <div className="sidebar-sub-item">Comp-Off Policy</div>
              <div className="sidebar-sub-item">Policy Documents</div>
              <div className="sidebar-sub-item">Referral Policy</div>
              <div className="sidebar-sub-item">Onboarding Settings</div>
              <div className="sidebar-sub-item">Document Settings</div>
              <div className="sidebar-sub-item">Employee Resignation</div>
              <div className="sidebar-sub-item">Feedback Settings</div>
              <div className="sidebar-sub-item">Help Desk Settings</div>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="hrms-content">
            {/* Header / Breadcrumb */}
            <div className="hrms-content-header">
              <div>
                <div className="breadcrumb">
                  Settings / {activeTab === 'leave' ? 'Leave Type And Policy' : 'Attendance Policy Settings'}
                </div>
                <h2>{activeTab === 'leave' ? 'Leave Type & Policy' : 'Attendance Tracking & Punch Rules'}</h2>
                <p className="subtitle">
                  {activeTab === 'leave' 
                    ? 'Automatically generated leave types & policy configurations for ' + (inquiry?.company || 'Organization')
                    : 'Automatically generated attendance tracking rules & shift timings'}
                </p>
              </div>
              <div className="header-actions">
                <div className="search-box-sm">
                  <span>🔍</span>
                  <input type="text" placeholder="Search..." readOnly />
                </div>
                <button className="btn-primary-hrms">
                  + {activeTab === 'leave' ? 'New Leave Type' : 'New Attendance Rule'}
                </button>
              </div>
            </div>

            {/* Content Tabs */}
            {activeTab === 'leave' && (
              <div className="policy-section-list">
                {/* Dynamically render Leave Policies based on orgData.policies */}
                {policies.leavePolicy ? (
                  <div className="hrms-card">
                    <div className="hrms-card-header">
                      <div className="card-left-title">
                        <span className="drag-handle">:::</span>
                        <h4>Leave Policy (Auto Created)</h4>
                        <span className="badge-blue">Leave</span>
                      </div>
                      <span className="more-btn">•••</span>
                    </div>
                    <div className="hrms-table-header">
                      <div>Policy Name</div>
                      <div>Assign Employees</div>
                      <div className="text-right">Action</div>
                    </div>
                    <div className="hrms-table-row">
                      <div className="policy-name-cell">LWP</div>
                      <div className="assign-cell">All Employees</div>
                      <div className="text-right action-dots">•••</div>
                    </div>
                    <div className="hrms-card-footer">
                      <button className="create-link">+ Create New Leave Policy</button>
                    </div>
                  </div>
                ) : null}
              </div>
            )}

            {activeTab === 'attendance' && (
              <div className="policy-section-list">
                {/* Dynamically render Attendance Policies based on orgData.policies */}
                {policies.attendancePolicy ? (
                  <div className="hrms-card">
                    <div className="hrms-card-header">
                      <div className="card-left-title">
                        <span className="drag-handle">:::</span>
                        <h4>Attendance Policy (Auto Created)</h4>
                        <span className="badge-green">Active</span>
                      </div>
                      <span className="more-btn">•••</span>
                    </div>
                    <div className="hrms-table-header">
                      <div>Policy Rule Name</div>
                      <div>Configured Status</div>
                      <div className="text-right">Action</div>
                    </div>
                    <div className="hrms-table-row">
                      <div className="policy-name-cell">Default Shift (09:30 AM - 06:30 PM)</div>
                      <div className="assign-cell"><span className="status-pill active">Enabled</span></div>
                      <div className="text-right action-dots">•••</div>
                    </div>
                    <div className="hrms-card-footer">
                      <button className="create-link">+ Add New Attendance Rule</button>
                    </div>
                  </div>
                ) : null}
              </div>
            )}

          </main>
        </div>
      </div>
    </div>
  );
};

export default HRMSPlatformModal;
