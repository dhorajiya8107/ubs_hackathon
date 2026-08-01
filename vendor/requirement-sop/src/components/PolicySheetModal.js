import React from 'react';
import './PolicySheetModal.css';

const PolicySheetModal = ({ inquiry, onClose }) => {
  if (!inquiry) return null;

  const handlePrint = () => {
    window.print();
  };

  const hasAttendance = inquiry.sopChecks?.attendancePolicy || inquiry.sop;
  const hasLeave = inquiry.sopChecks?.leavePolicy || inquiry.sop;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="policy-sheet-modal" onClick={e => e.stopPropagation()}>
        <div className="policy-sheet-header">
          <h2>Policy Sheet Preview</h2>
          <div className="header-actions">
            <button className="btn-print" onClick={handlePrint}>🖨️ Print / Save PDF</button>
            <button className="close-btn" onClick={onClose}>✕</button>
          </div>
        </div>
        
        <div className="policy-sheet-body">
          <div className="sheet-document" id="printable-sheet">
            <div className="sheet-title">SOP Policy Configuration Sheet</div>
            <div className="sheet-meta">
              <span><strong>Generated On:</strong> {new Date().toLocaleString()}</span>
              <span><strong>Inquiry ID:</strong> INQ-{inquiry.id.toString().padStart(4, '0')}</span>
            </div>

            {/* Company Info */}
            <div className="sheet-section">
              <h3>Company Information</h3>
              <table className="sheet-table">
                <tbody>
                  <tr>
                    <td className="label">Company Name</td>
                    <td className="value">{inquiry.company}</td>
                    <td className="label">Contact Name</td>
                    <td className="value">{inquiry.name}</td>
                  </tr>
                  <tr>
                    <td className="label">Email Address</td>
                    <td className="value">{inquiry.email}</td>
                    <td className="label">Phone Number</td>
                    <td className="value">{inquiry.mobile}</td>
                  </tr>
                  <tr>
                    <td className="label">Employees</td>
                    <td className="value">{inquiry.employees}</td>
                    <td className="label">Country</td>
                    <td className="value">{inquiry.country}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* SOP Selection Summary */}
            <div className="sheet-section">
              <h3>Configured SOP Overview</h3>
              <div className="sop-list">
                <div className="sop-item">
                  <span className="check-box">{hasAttendance ? '☑' : '☐'}</span>
                  <span className="sop-name">Attendance Policy (Includes Shift Rules)</span>
                </div>
                <div className="sop-item">
                  <span className="check-box">{hasLeave ? '☑' : '☐'}</span>
                  <span className="sop-name">Leave Policy (Entitlement, Accrual & Reset)</span>
                </div>
              </div>
            </div>

            {/* Attendance & Shift Policy Full Details */}
            {hasAttendance && (
              <div className="sheet-section">
                <div className="section-header-block">
                  <h3>✅ Attendance & Shift Policy Details</h3>
                </div>
                
                <div className="policy-detail-card">
                  <h4>1. Basic Shift Information</h4>
                  <table className="inner-detail-table">
                    <tbody>
                      <tr>
                        <td><strong>Shift Code:</strong> DEFAULT</td>
                        <td><strong>Shift Name:</strong> DEFAULT</td>
                        <td><strong>Applicable Shifts:</strong> DEFAULT, Test, Copy</td>
                      </tr>
                    </tbody>
                  </table>

                  <h4 className="mt-sm">2. Working Days & Timings</h4>
                  <p className="detail-line"><strong>Working Days:</strong> Monday, Tuesday, Wednesday, Thursday, Friday, Saturday (6 Days/Week)</p>
                  <table className="inner-detail-table">
                    <thead>
                      <tr>
                        <th>Day</th>
                        <th>In Time</th>
                        <th>Out Time</th>
                        <th>Max Hours</th>
                      </tr>
                    </thead>
                    <tbody>
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => (
                        <tr key={day}>
                          <td>{day}</td>
                          <td>09:30 AM</td>
                          <td>06:30 PM</td>
                          <td>09:00 Hours</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <h4 className="mt-sm">3. Shift & Break Rules</h4>
                  <ul className="detail-list">
                    <li><strong>Maximum Break Duration:</strong> 30 Minutes</li>
                    <li><strong>Calculation Type:</strong> First Clock-in & Last Clock-out</li>
                    <li><strong>Min Productivity Hours:</strong> Half Day: 4 Hours | Full Day: 8 Hours</li>
                    <li><strong>Weekend Policy Code:</strong> WK (WKP - Sunday Off)</li>
                  </ul>

                  <h4 className="mt-sm">4. Tracking & Missed Punch Penalties</h4>
                  <ul className="detail-list">
                    <li><strong>Tracking Settings:</strong> Geo-Fencing & IP Restriction enabled</li>
                    <li><strong>Missing Clock Out Penalty:</strong> Applied (Deduct Leave - Full Day)</li>
                  </ul>
                </div>
              </div>
            )}
            
            {/* Leave Policy Full Details */}
            {hasLeave && (
              <div className="sheet-section">
                <div className="section-header-block">
                  <h3>📅 Leave Policy Details</h3>
                </div>
                
                <div className="policy-detail-card">
                  <h4>1. Leave Pay Formula & Entitlement</h4>
                  <ul className="detail-list">
                    <li><strong>Leave Pay Calculation:</strong> Monthly based calculated amount paid</li>
                    <li><strong>Entitlement Effective Date:</strong> Effective after 0 Days from Date of Joining</li>
                  </ul>

                  <h4 className="mt-sm">2. Accrual Rules</h4>
                  <ul className="detail-list">
                    <li><strong>Accrual Schedule:</strong> Yearly on 1st Jan</li>
                    <li><strong>Agreement Basis:</strong> Calculated using employee agreement start date</li>
                    <li><strong>Restrictions:</strong> Restrict accrual on last working day & notice period</li>
                  </ul>

                  <h4 className="mt-sm">3. Reset & Carry Forward</h4>
                  <ul className="detail-list">
                    <li><strong>Reset Interval:</strong> Yearly (On the Last Day - 31st Dec)</li>
                    <li><strong>Priority:</strong> Encashment over Carry Forward</li>
                    <li><strong>Encashment Deduction:</strong> Deduct Encashment Amount Enabled</li>
                    <li><strong>Carry Forward Rules:</strong> Percentage calculation with min/max limit checks</li>
                  </ul>
                </div>
              </div>
            )}

            <div className="sheet-footer">
              <p>Superworks Data Migration & Mapper — SOP Policy Configuration Export</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PolicySheetModal;
