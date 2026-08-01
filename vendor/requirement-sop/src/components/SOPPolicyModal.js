import React, { useState } from 'react';
import './SOPPolicyModal.css';

const SOPPolicyModal = ({ onClose, onApply, selectedSops, isReadOnly = false }) => {
  // In read-only/view mode, expand all sections by default
  const [expandedSections, setExpandedSections] = useState({
    shift: true,
    attendance: isReadOnly,
    leave: isReadOnly,
  });

  // Shift Policy checkboxes
  const [shiftChecks, setShiftChecks] = useState({
    basicInfo: false,
    shiftMode: false,
    workingHours: false,
    weekendDef: false,
    shiftRules: false,
    timingDuration: false,
  });

  // Attendance Policy checkboxes
  const [attendanceChecks, setAttendanceChecks] = useState({
    trackingSettings: false,
    punchRules: false,
    overtimeSettings: false,
    regularization: false,
    compOff: false,
    onDuty: false,
  });

  // Leave Policy checkboxes
  const [leaveChecks, setLeaveChecks] = useState({
    leavePayFormula: false,
    leaveEntitlement: false,
    accrualSettings: false,
    accrualInterval: false,
    priority: false,
    encashment: false,
    carryForward: false,
    agreementRestrictions: false,
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const toggleCheck = (setter, key) => {
    setter(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const selectAllInSection = (setter, checks) => {
    const allChecked = Object.values(checks).every(v => v);
    const newVal = !allChecked;
    setter(prev => {
      const updated = {};
      Object.keys(prev).forEach(k => { updated[k] = newVal; });
      return updated;
    });
  };

  const getCheckedCount = (checks) => Object.values(checks).filter(v => v).length;
  const getTotalCount = (checks) => Object.keys(checks).length;

  const handleApply = () => {
    onApply({
      shift: shiftChecks,
      attendance: attendanceChecks,
      leave: leaveChecks,
    });
  };

  const totalSelected = getCheckedCount(shiftChecks) + getCheckedCount(attendanceChecks) + getCheckedCount(leaveChecks);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="sop-policy-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="sop-policy-modal-header">
          <h2>
            <span className="policy-icon">📋</span>
            SOP Policy Configuration
            {isReadOnly && (
              <span style={{ background: '#e2e8f0', color: '#475569', fontSize: '11px', padding: '3px 10px', borderRadius: '12px', marginLeft: '12px', fontWeight: 'bold' }}>
                👁️ View Only Mode
              </span>
            )}
          </h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        {/* Body */}
        <div className="sop-policy-modal-body">
          <fieldset disabled={isReadOnly} style={{ border: 'none', padding: 0, margin: 0, width: '100%', pointerEvents: isReadOnly ? 'none' : 'auto' }}>

          {/* ========= ATTENDANCE POLICY ========= */}
          {selectedSops.attendancePolicy && (
            <div className="policy-section">
              <div
                className="policy-section-header attendance"
                onClick={() => toggleSection('attendance')}
              >
                <div className="policy-section-left">
                  <div className="policy-section-icon attendance">✅</div>
                  <div className="policy-section-info">
                    <h3>Attendance Policy</h3>
                    <p>Configure attendance tracking & punch rules</p>
                  </div>
                </div>
                <div className={`policy-toggle ${expandedSections.attendance ? 'expanded' : ''}`}>
                  ▾
                </div>
              </div>

              <div className={`policy-content detailed-mode ${expandedSections.attendance ? 'expanded' : ''}`}>

                {/* --- SHIFT POLICY CARDS --- */}
                {/* 1. Basic Information */}
                <div className="policy-card">
                  <div className="policy-card-header">
                    <div className="card-icon" style={{ background: '#e8f0fe', color: '#1a73e8' }}>✏️</div>
                    <div className="card-title-block">
                      <h4>Basic Information</h4>
                      <p>Shift code, name, type, and description</p>
                    </div>
                  </div>
                  <div className="policy-card-body">
                    <div className="form-row mb-md">
                      <div style={{ flex: 1 }}>
                        <span className="text-muted d-block mb-xs" style={{ fontSize: '11px' }}>Shift Code <span style={{ color: 'red' }}>*</span></span>
                        <input type="text" className="inline-input w-100" defaultValue="DEF" style={{ padding: '10px 12px', fontSize: '13px' }} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <span className="text-muted d-block mb-xs" style={{ fontSize: '11px' }}>Shift Name <span style={{ color: 'red' }}>*</span></span>
                        <input type="text" className="inline-input w-100" defaultValue="DEFAULT" style={{ padding: '10px 12px', fontSize: '13px' }} />
                      </div>
                    </div>
                    <div className="form-row mb-md">
                      <div style={{ flex: 1 }}>
                        <span className="text-muted d-block mb-xs" style={{ fontSize: '11px' }}>Description</span>
                        <textarea className="inline-input w-100" style={{ height: '42px', resize: 'none', padding: '10px 12px', fontSize: '13px' }} defaultValue="DEFAULT" />
                      </div>
                      <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end' }}>
                        <select className="inline-select w-100" style={{ padding: '10px 12px', fontSize: '13px', height: '42px' }}>
                          <option>Select Shift Type</option>
                          <option>First Shift</option>
                          <option>Second Shift</option>
                          <option>Night Shift</option>
                          <option>General Shift</option>
                        </select>
                      </div>
                    </div>
                    <label className="detailed-checkbox success mt-sm">
                      <input type="checkbox" defaultChecked />
                      <span>Default Shift</span>
                    </label>
                  </div>
                </div>

                {/* 2. Shift Mode & Advanced Settings */}
                <div className="policy-card">
                  <div className="policy-card-header">
                    <div className="card-icon">⚙️</div>
                    <div className="card-title-block">
                      <h4>Shift Mode & Advanced Settings</h4>
                      <p>Auto-scheduling, bio device, shift mode</p>
                    </div>
                  </div>
                  <div className="policy-card-body">
                    <div className="radio-group mb-md">
                      <label className="radio-label">
                        <input type="radio" name="shiftMode" defaultChecked />
                        <span>Regular <span className="info-icon">i</span></span>
                      </label>
                      <label className="radio-label">
                        <input type="radio" name="shiftMode" />
                        <span>Flexible <span className="info-icon">i</span></span>
                      </label>
                    </div>
                    <div className="d-flex align-items-center justify-content-between mt-sm" style={{ cursor: 'pointer' }}>
                      <span className="link-text" style={{ margin: 0 }}>Click here for Advanced Settings</span>
                      <span style={{ color: '#1a73e8' }}>▼</span>
                    </div>
                  </div>
                </div>

                {/* 3. Working Hours */}
                <div className="policy-card">
                  <div className="policy-card-header">
                    <div className="card-icon">🕒</div>
                    <div className="card-title-block">
                      <h4>Working Hours</h4>
                      <p>Define working hours for each day</p>
                    </div>
                  </div>
                  <div className="policy-card-body">
                    <p className="text-dark mb-sm" style={{ fontSize: '11px', fontWeight: 600 }}>Note: Please Select Less Or Equal Then Maximum Working Hours.</p>
                    <div className="week-day-selector mb-md">
                      {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
                        <div key={idx} className={`day-circle ${['M', 'T', 'W', 'T', 'F', 'S'].includes(day) && idx !== 0 ? 'active' : ''}`}>{day}</div>
                      ))}
                    </div>

                    <div className="working-hours-list">
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day, idx) => (
                        <div className="working-hour-row" key={day}>
                          <div className="day-name">{day}</div>
                          <div className="time-range-box">
                            <div className="time-inputs">
                              <div style={{ display: 'flex', alignItems: 'center', background: 'transparent' }}>
                                <input type="text" defaultValue="09:30 AM" style={{ border: 'none', outline: 'none', width: '56px', fontSize: '12px', color: '#666', background: 'transparent' }} />
                                <span style={{ color: '#ccc', cursor: 'pointer', fontSize: '11px', marginLeft: '2px' }}>×</span>
                              </div>
                              <span className="text-muted mx-sm" style={{ fontSize: '12px' }}>to</span>
                              <div style={{ display: 'flex', alignItems: 'center', background: 'transparent' }}>
                                <input type="text" defaultValue="06:30 PM" style={{ border: 'none', outline: 'none', width: '56px', fontSize: '12px', color: '#666', background: 'transparent' }} />
                                <span style={{ color: '#ccc', cursor: 'pointer', fontSize: '11px', marginLeft: '2px' }}>×</span>
                              </div>
                            </div>
                            <div className="total-hrs">09 Hrs 00 Mins</div>
                          </div>
                          {idx === 0 && <span style={{ color: '#1a73e8', cursor: 'pointer' }}>🔄</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 4. Shift Rules */}
                <div className="policy-card">
                  <div className="policy-card-header">
                    <div className="card-icon">📋</div>
                    <div className="card-title-block">
                      <h4>Shift Rules</h4>
                      <p>Half/Full day hours, grace periods, restrictions</p>
                    </div>
                  </div>
                  <div className="policy-card-body">
                    <div className="form-row mb-md">
                      <div className="input-group-labeled">
                        <span className="group-label">Minimum Hours (Half Day)</span>
                        <input type="number" className="inline-input w-100" defaultValue="5" />
                        <span className="info-icon absolute">i</span>
                      </div>
                      <div className="input-group-labeled">
                        <span className="group-label">Minimum Hours (Full Day)</span>
                        <input type="number" className="inline-input w-100" defaultValue="9" />
                        <span className="info-icon absolute">i</span>
                      </div>
                      <div className="input-group-labeled">
                        <span className="group-label">Maximum Working Hours</span>
                        <input type="number" className="inline-input w-100" defaultValue="16" />
                        <span className="info-icon absolute">i</span>
                      </div>
                    </div>

                    <div className="mt-md mb-sm">
                      <label className="detailed-checkbox success">
                        <input type="checkbox" defaultChecked />
                        <span>Grace To Punch Early</span>
                      </label>
                      <input type="number" className="inline-input short mx-sm" defaultValue="15" />
                      <span className="text-muted">Minutes</span>
                    </div>

                    <div className="mt-sm mb-sm">
                      <label className="detailed-checkbox">
                        <input type="checkbox" />
                        <span>Require Reason for Early Clock-In <span className="info-icon">i</span></span>
                      </label>
                    </div>

                    <div className="mt-sm">
                      <label className="detailed-checkbox">
                        <input type="checkbox" />
                        <span>Maximum Break</span>
                      </label>
                      <input type="number" className="inline-input short mx-sm" defaultValue="0" />
                      <span className="text-muted">Minutes <span className="info-icon">i</span></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========= LEAVE POLICY ========= */}
          {selectedSops.leavePolicy && (
            <div className="policy-section">
              <div
                className="policy-section-header leave"
                onClick={() => toggleSection('leave')}
              >
                <div className="policy-section-left">
                  <div className="policy-section-icon leave">📅</div>
                  <div className="policy-section-info">
                    <h3>Leave Policy</h3>
                    <p>Configure leave entitlement, accrual & encashment</p>
                  </div>
                </div>
                <div className={`policy-toggle ${expandedSections.leave ? 'expanded' : ''}`}>
                  ▾
                </div>
              </div>

              <div className={`policy-content detailed-mode ${expandedSections.leave ? 'expanded' : ''}`}>

                {/* 1. Leave Pay Formula */}
                <div className="policy-card">
                  <div className="policy-card-header">
                    <div className="card-icon">%</div>
                    <div className="card-title-block">
                      <h4>Leave Pay Formula</h4>
                      <p>Configure leave pay calculation formula</p>
                    </div>
                  </div>
                  <div className="policy-card-body row-layout">
                    <label className="detailed-checkbox">
                      <input type="checkbox" />
                      <span>Leave Pay Formula</span>
                    </label>
                    <button className="add-formula-btn">+ Add Formula</button>
                    <span className="text-muted">based calculated amount paid per</span>
                    <select className="inline-select">
                      <option>Monthly</option>
                    </select>
                  </div>
                </div>

                {/* 2. Leave Entitlement */}
                <div className="policy-card">
                  <div className="policy-card-header">
                    <div className="card-icon">🏢</div>
                    <div className="card-title-block">
                      <h4>Leave Entitlement <span className="info-icon">i</span></h4>
                      <p>Configure when leave entitlement becomes effective for employees</p>
                    </div>
                  </div>
                  <div className="policy-card-body">
                    <div className="form-row">
                      <span className="text-muted">Effective After</span>
                      <input type="number" className="inline-input short" defaultValue="0" />
                      <select className="inline-select">
                        <option>Days</option>
                      </select>
                      <span className="text-muted">From</span>
                      <select className="inline-select">
                        <option>Date of Joining</option>
                      </select>
                      <span className="info-icon">i</span>
                    </div>
                    <div className="form-row mt-md">
                      <span className="text-muted">The new employee can apply for leave after</span>
                      <input type="number" className="inline-input short" defaultValue="0" />
                      <select className="inline-select">
                        <option>Days</option>
                      </select>
                      <span className="text-muted">their</span>
                      <select className="inline-select">
                        <option>Date of Joining</option>
                      </select>
                      <span className="info-icon">i</span>
                    </div>
                  </div>
                </div>

                {/* 3. Accrual Settings */}
                <div className="policy-card">
                  <div className="policy-card-header">
                    <div className="card-icon">🔄</div>
                    <div className="card-title-block">
                      <h4>Accrual Settings</h4>
                      <p>Configure leave accrual intervals and rules</p>
                    </div>
                  </div>
                  <div className="policy-card-body">
                    <label className="detailed-checkbox success mb-md">
                      <input type="checkbox" defaultChecked />
                      <span>Accrual <span className="info-icon">i</span></span>
                    </label>

                    <div className="gray-box">
                      <h5>Accrual Interval & Schedule</h5>
                      <div className="mt-sm">
                        <label className="detailed-checkbox">
                          <input type="checkbox" />
                          <span>
                            Stop accrual when leave balance reaches
                            <input type="number" className="inline-input short mx-sm" defaultValue="0" />
                            maximum limit.
                          </span>
                        </label>
                      </div>

                      <div className="divider my-md"></div>

                      <div className="mt-sm">
                        <label className="detailed-checkbox align-top">
                          <input type="checkbox" />
                          <div className="checkbox-text-block">
                            <span>Calculate accrual using the employee's agreement <span className="info-icon">i</span></span>
                            <small className="text-muted d-block mt-xs">Total is credited up front on the agreement start date.</small>
                          </div>
                        </label>
                      </div>

                      <div className="form-row mt-md">
                        <select className="inline-select w-auto">
                          <option>Yearly</option>
                        </select>
                        <span className="text-muted">On the</span>
                        <select className="inline-select w-auto">
                          <option>1st</option>
                        </select>
                        <select className="inline-select w-auto">
                          <option>Jan</option>
                        </select>
                        <span className="text-muted ml-sm">No. of Days</span>
                        <input type="number" className="inline-input short" defaultValue="0" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Agreement & Restrictions */}
                <div className="policy-card">
                  <div className="policy-card-body">
                    <h5>Agreement & Restrictions</h5>
                    <p className="text-dark mb-sm mt-sm">Do you want to consider leave accrual based on Agreement/Compensation End Date?</p>
                    <div className="radio-group mb-md">
                      <label className="radio-label">
                        <input type="radio" name="accrualAgreement" />
                        <span>Yes</span>
                      </label>
                      <label className="radio-label">
                        <input type="radio" name="accrualAgreement" defaultChecked />
                        <span>No</span>
                      </label>
                    </div>

                    <div className="mt-sm mb-sm">
                      <label className="detailed-checkbox success">
                        <input type="checkbox" defaultChecked />
                        <span>Do you want to restrict leave accrual on the last working day? <span className="info-icon">i</span></span>
                      </label>
                    </div>

                    <div className="mt-sm">
                      <label className="detailed-checkbox">
                        <input type="checkbox" />
                        <span>Would you like to restrict leave accrual at the start of the notice period? <span className="info-icon">i</span></span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* 5. Prorate Settings */}
                <div className="policy-card">
                  <div className="policy-card-body">
                    <h5>Prorate Settings</h5>
                    <p className="text-dark mb-sm mt-sm">Prorate Accrual</p>
                    <div className="radio-group vertical">
                      <label className="radio-label">
                        <input type="radio" name="prorate" defaultChecked />
                        <span>Pro rate <span className="info-icon">i</span> <span className="link-text">Advanced</span></span>
                      </label>
                      <label className="radio-label">
                        <input type="radio" name="prorate" />
                        <span>Do not Pro rate <span className="info-icon">i</span></span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* 6. Reset & Carry Forward */}
                <div className="policy-card">
                  <div className="policy-card-header">
                    <div className="card-icon">🔄</div>
                    <div className="card-title-block">
                      <h4>Reset & Carry Forward</h4>
                      <p>Configure leave reset, carry forward, and encashment rules</p>
                    </div>
                  </div>
                  <div className="policy-card-body">
                    <label className="detailed-checkbox success mb-md">
                      <input type="checkbox" defaultChecked />
                      <span>Reset <span className="info-icon">i</span></span>
                    </label>

                    <div className="form-section-title mt-md">Reset Settings</div>
                    <div className="mt-sm mb-md">
                      <label className="detailed-checkbox">
                        <input type="checkbox" />
                        <span>Reset at End of Agreement <span className="info-icon">i</span></span>
                      </label>
                    </div>

                    <div className="form-row mb-lg">
                      <select className="inline-select w-auto">
                        <option>Yearly</option>
                        <option>Quarterly</option>
                        <option>Monthly</option>
                      </select>
                      <span className="text-muted">On the</span>
                      <select className="inline-select w-auto">
                        <option>Last Day - 31st</option>
                        <option>1st</option>
                        <option>15th</option>
                      </select>
                      <select className="inline-select w-auto">
                        <option>Jan</option>
                        <option>Feb</option>
                        <option>Mar</option>
                        <option>Apr</option>
                        <option>May</option>
                        <option>Jun</option>
                        <option>Jul</option>
                        <option>Aug</option>
                        <option>Sep</option>
                        <option>Oct</option>
                        <option>Nov</option>
                        <option>Dec</option>
                      </select>
                    </div>

                    <div className="form-section-title">Priority</div>
                    <p className="text-dark mb-sm mt-xs">Prioritize between Encashment and Carry Forward of Leaves?</p>
                    <div className="radio-group vertical mb-md">
                      <label className="radio-label">
                        <input type="radio" name="priority" defaultChecked />
                        <span>Encashment</span>
                      </label>
                      <label className="radio-label">
                        <input type="radio" name="priority" />
                        <span>Carry Forward</span>
                      </label>
                    </div>

                    <div className="mt-sm mb-md">
                      <label className="detailed-checkbox success">
                        <input type="checkbox" defaultChecked />
                        <span>Deduct Encashment Amount <span className="info-icon">i</span></span>
                      </label>
                    </div>

                    <div className="gray-box mt-md">
                      <h5>Carry Forward</h5>
                      <div className="white-inner-box mt-sm">
                        <div className="form-row mb-md">
                          <select className="inline-select">
                            <option>Carry Forward</option>
                          </select>
                          <input type="number" className="inline-input short" defaultValue="0" />
                          <select className="inline-select">
                            <option>Percentage</option>
                          </select>
                        </div>
                        <div className="form-row">
                          <span className="text-muted">Max Limit</span>
                          <input type="number" className="inline-input short" defaultValue="0" />
                          <span className="text-muted ml-sm">Min Limit</span>
                          <input type="number" className="inline-input short" defaultValue="0" />
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            </div>
          )}

          {/* If no SOP selected */}
          {!selectedSops.shiftPolicy && !selectedSops.attendancePolicy && !selectedSops.leavePolicy && (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>📋</div>
              <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-medium)' }}>No SOP policies selected</p>
              <p style={{ fontSize: '12px', marginTop: '4px' }}>Please go back and select at least one SOP policy to configure</p>
            </div>
          )}

          {/* Summary */}
          {totalSelected > 0 && (
            <div className="policy-summary">
              <div className="policy-summary-item">
                <span className="count">{totalSelected}</span> total policies selected
              </div>
              {getCheckedCount(shiftChecks) > 0 && (
                <div className="policy-summary-item">
                  ⏰ Shift: <span className="count">{getCheckedCount(shiftChecks)}</span>
                </div>
              )}
              {getCheckedCount(attendanceChecks) > 0 && (
                <div className="policy-summary-item">
                  ✅ Attendance: <span className="count">{getCheckedCount(attendanceChecks)}</span>
                </div>
              )}
              {getCheckedCount(leaveChecks) > 0 && (
                <div className="policy-summary-item">
                  📅 Leave: <span className="count">{getCheckedCount(leaveChecks)}</span>
                </div>
              )}
            </div>
          )}
          </fieldset>
        </div>

        {/* Footer */}
        <div className="sop-policy-modal-footer">
          {isReadOnly ? (
            <button className="btn-apply" onClick={onClose} style={{ background: '#64748b' }}>Close View</button>
          ) : (
            <>
              <button className="btn-skip" onClick={onClose}>Skip</button>
              <button className="btn-apply" onClick={handleApply}>Apply & Save</button>
            </>
          )}
        </div>
      </div>
    </div >
  );
};

export default SOPPolicyModal;
