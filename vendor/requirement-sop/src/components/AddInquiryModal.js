import React, { useState } from 'react';
import './AddInquiryModal.css';

const AddInquiryModal = ({ onClose, onSave, initialData, initialSopChecks, mode = 'add' }) => {
  const [formData, setFormData] = useState(() => ({
    companyName: '',
    firstName: '',
    lastName: '',
    email: '',
    phoneCode: '+91',
    phoneNumber: '',
    numberOfEmployees: '1-5',
    country: '',
    industry: '',
    status: 'New',
    partner: 'Partner',
    ...initialData,
  }));

  const [sopChecks, setSopChecks] = useState(() => ({
    attendancePolicy: false,
    leavePolicy: false,
    ...initialSopChecks,
  }));

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSopToggle = (key) => {
    setSopChecks(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    onSave(formData, sopChecks);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="add-inquiry-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="add-inquiry-modal-header">
          <h2>{mode === 'edit' ? 'Edit Inquiry' : 'Add Inquiry'}</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        {/* Body */}
        <div className="add-inquiry-modal-body">
          {/* Row 1 - Company Name & First Name */}
          <div className="form-row">
            <div className="form-group">
              <label>Company Name <span className="required">*</span></label>
              <input
                type="text"
                placeholder="Company Name"
                value={formData.companyName}
                onChange={e => handleInputChange('companyName', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>First Name <span className="required">*</span></label>
              <input
                type="text"
                placeholder="First Name"
                value={formData.firstName}
                onChange={e => handleInputChange('firstName', e.target.value)}
              />
            </div>
          </div>

          {/* Row 2 - Last Name & Email */}
          <div className="form-row">
            <div className="form-group">
              <label>Last Name <span className="required">*</span></label>
              <input
                type="text"
                placeholder="Last Name"
                value={formData.lastName}
                onChange={e => handleInputChange('lastName', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Email <span className="required">*</span></label>
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={e => handleInputChange('email', e.target.value)}
              />
            </div>
          </div>

          {/* Row 3 - Phone & Employees */}
          <div className="form-row">
            <div className="form-group">
              <label>Phone Number <span className="required">*</span></label>
              <div className="phone-input-group">
                <div className="phone-country-code">
                  <span className="flag">🇮🇳</span>
                  <span>▾</span>
                  <span>+91</span>
                </div>
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={formData.phoneNumber}
                  onChange={e => handleInputChange('phoneNumber', e.target.value)}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Number of Employees <span className="required">*</span></label>
              <select
                value={formData.numberOfEmployees}
                onChange={e => handleInputChange('numberOfEmployees', e.target.value)}
              >
                <option value="1-5">1-5</option>
                <option value="6-10">6-10</option>
                <option value="11-25">11-25</option>
                <option value="26-50">26-50</option>
                <option value="51-100">51-100</option>
                <option value="100+">100+</option>
              </select>
            </div>
          </div>

          {/* Row 4 - Country & Industry */}
          <div className="form-row">
            <div className="form-group">
              <label>Country <span className="required">*</span></label>
              <select
                value={formData.country}
                onChange={e => handleInputChange('country', e.target.value)}
              >
                <option value="">Select Country</option>
                <option value="India">India</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="Canada">Canada</option>
                <option value="Argentina">Argentina</option>
                <option value="Germany">Germany</option>
                <option value="Egypt">Egypt</option>
                <option value="Albania">Albania</option>
                <option value="USA">USA</option>
                <option value="Australia">Australia</option>
              </select>
            </div>
            <div className="form-group">
              <label>Industry <span className="required">*</span></label>
              <select
                value={formData.industry}
                onChange={e => handleInputChange('industry', e.target.value)}
              >
                <option value="">Select Industry</option>
                <option value="Technology">Technology</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Finance">Finance</option>
                <option value="Education">Education</option>
                <option value="Manufacturing">Manufacturing</option>
                <option value="Retail">Retail</option>
              </select>
            </div>
          </div>

          {/* Row 5 - Status & Partner */}
          <div className="form-row">
            <div className="form-group">
              <label>Status <span className="required">*</span></label>
              <select
                value={formData.status}
                onChange={e => handleInputChange('status', e.target.value)}
              >
                <option value="New">New</option>
                <option value="In Progress">In Progress</option>
                <option value="Contacted">Contacted</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <div className="form-group">
              <label>Partner</label>
              <select
                value={formData.partner}
                onChange={e => handleInputChange('partner', e.target.value)}
              >
                <option value="Partner">Partner</option>
                <option value="Direct">Direct</option>
                <option value="Referral">Referral</option>
              </select>
            </div>
          </div>



          {/* SOP Section */}
          <div className="sop-section">
            <div className="sop-section-title">
              <span className="sop-icon">SOP</span>
              Standard Operating Procedures
            </div>
            <div className="sop-checkbox-grid">
              <label
                className={`sop-checkbox-item ${sopChecks.attendancePolicy ? 'checked' : ''}`}
                onClick={() => handleSopToggle('attendancePolicy')}
              >
                <input
                  type="checkbox"
                  checked={sopChecks.attendancePolicy}
                  onChange={() => { }}
                />
                <span>Attendance Policy</span>
              </label>
              <label
                className={`sop-checkbox-item ${sopChecks.leavePolicy ? 'checked' : ''}`}
                onClick={() => handleSopToggle('leavePolicy')}
              >
                <input
                  type="checkbox"
                  checked={sopChecks.leavePolicy}
                  onChange={() => { }}
                />
                <span>Leave Policy</span>
              </label>
            </div>
          </div>
          <div className="form-row single" style={{ padding: "10px" }}>
            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                id="extraDescCheck"
                checked={formData.extraDescEnabled || false}
                onChange={e => setFormData(prev => ({ ...prev, extraDescEnabled: e.target.checked }))}
                style={{ width: '16px', height: '16px', accentColor: 'var(--primary)', cursor: 'pointer' }}
              />
              <label htmlFor="extraDescCheck" style={{ margin: 0, cursor: 'pointer', fontSize: '13px', color: 'var(--text-dark)', fontWeight: '500' }}>
                Add Additional Description
              </label>
            </div>
          </div>
          {/* Conditional Textarea */}
          {formData.extraDescEnabled && (
            <div className="form-row single">
              <div className="form-group">
                <label>Additional Description</label>
                <textarea
                  rows="3"
                  placeholder="Enter additional description or notes..."
                  value={formData.extraDescription || ''}
                  onChange={e => setFormData(prev => ({ ...prev, extraDescription: e.target.value }))}
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '13px', resize: 'vertical', fontFamily: 'inherit' }}
                />
              </div>
            </div>
          )}
        </div>



        {/* Footer */}
        <div className="add-inquiry-modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={handleSave}>{mode === 'edit' ? 'Save changes' : 'Save'}</button>
        </div>
      </div>
    </div>
  );
};

export default AddInquiryModal;
