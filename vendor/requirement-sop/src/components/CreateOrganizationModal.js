import React, { useState } from 'react';
import './CreateOrganizationModal.css';

const CreateOrganizationModal = ({ inquiry, onClose, onCreate }) => {
  const [formData, setFormData] = useState({
    accountManager: '',
    salesPerson: '',
    partner: '',
    paid: '',
    industry: '',
    businessCategory: '',
    classification: '',
    businessModel: '',
    establishmentDate: '',
  });

  const [policyChecks, setPolicyChecks] = useState({
    attendancePolicy: inquiry?.sopChecks?.attendancePolicy ?? true,
    leavePolicy: inquiry?.sopChecks?.leavePolicy ?? true,
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePolicyToggle = (key) => {
    setPolicyChecks(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCreate = () => {
    onCreate({ ...formData, policies: policyChecks });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="create-org-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="create-org-header">
          <h2>Create Organization</h2>
          <button className="close-btn-org" onClick={onClose}>✕</button>
        </div>

        {/* Body */}
        <div className="create-org-body">
          {/* Confirmation Question */}
          <div className="create-org-confirm">
            <div className="confirm-icon">
              <span>?</span>
            </div>
            <p className="confirm-text">
              Are you sure you want to create organization <strong>{inquiry.company}</strong> ?
            </p>
          </div>

          {/* Form Fields */}
          <div className="org-form">
            <div className="org-form-group">
              <select
                value={formData.accountManager}
                onChange={e => handleInputChange('accountManager', e.target.value)}
              >
                <option value="">Account Manager *</option>
                <option value="manager1">John Smith</option>
                <option value="manager2">Jane Doe</option>
                <option value="manager3">Mike Johnson</option>
              </select>
            </div>

            <div className="org-form-group">
              <select
                value={formData.salesPerson}
                onChange={e => handleInputChange('salesPerson', e.target.value)}
              >
                <option value="">Sales Person *</option>
                <option value="sales1">Alice Brown</option>
                <option value="sales2">Bob Wilson</option>
                <option value="sales3">Carol Davis</option>
              </select>
            </div>

            <div className="org-form-group">
              <select
                value={formData.partner}
                onChange={e => handleInputChange('partner', e.target.value)}
              >
                <option value="">Partner</option>
                <option value="partner1">Partner A</option>
                <option value="partner2">Partner B</option>
                <option value="partner3">Partner C</option>
              </select>
            </div>

            <div className="org-form-group">
              <select
                value={formData.paid}
                onChange={e => handleInputChange('paid', e.target.value)}
              >
                <option value="">Select Paid</option>
                <option value="paid">Paid</option>
                <option value="free">Free</option>
                <option value="trial">Trial</option>
              </select>
            </div>

            <div className="org-form-group">
              <select
                value={formData.industry}
                onChange={e => handleInputChange('industry', e.target.value)}
              >
                <option value="">Select Industry</option>
                <option value="technology">Technology</option>
                <option value="healthcare">Healthcare</option>
                <option value="finance">Finance</option>
                <option value="education">Education</option>
                <option value="manufacturing">Manufacturing</option>
              </select>
            </div>

            <div className="org-form-group">
              <select
                value={formData.businessCategory}
                onChange={e => handleInputChange('businessCategory', e.target.value)}
              >
                <option value="">Select Business Category</option>
                <option value="startup">Startup</option>
                <option value="sme">SME</option>
                <option value="enterprise">Enterprise</option>
                <option value="corporate">Corporate</option>
              </select>
            </div>

            <div className="org-form-group">
              <select
                value={formData.classification}
                onChange={e => handleInputChange('classification', e.target.value)}
              >
                <option value="">Select Classification</option>
                <option value="a">Class A</option>
                <option value="b">Class B</option>
                <option value="c">Class C</option>
              </select>
            </div>

            <div className="org-form-group">
              <select
                value={formData.businessModel}
                onChange={e => handleInputChange('businessModel', e.target.value)}
              >
                <option value="">Select Business Model</option>
                <option value="b2b">B2B</option>
                <option value="b2c">B2C</option>
                <option value="saas">SaaS</option>
                <option value="marketplace">Marketplace</option>
              </select>
            </div>

            <div className="org-form-group date-group">
              <input
                type="date"
                value={formData.establishmentDate}
                onChange={e => handleInputChange('establishmentDate', e.target.value)}
                placeholder="Company Establishment Date *"
              />
              <label className="date-label">Company Establishment Date <span className="required">*</span></label>
            </div>
          </div>

          {/* Policy Checkboxes */}
          <div className="org-policy-section">
            <div className="org-policy-title">Policy Configuration</div>
            <div className="org-policy-list">
              <label
                className={`org-policy-item ${policyChecks.attendancePolicy ? 'checked' : ''}`}
                onClick={() => handlePolicyToggle('attendancePolicy')}
              >
                <input
                  type="checkbox"
                  checked={policyChecks.attendancePolicy}
                  onChange={() => {}}
                />
                <div className="org-policy-info">
                  <span className="org-policy-icon attendance">✅</span>
                  <div>
                    <span className="org-policy-name">Attendance Policy</span>
                    <span className="org-policy-desc">Configure attendance tracking, punch rules & overtime</span>
                  </div>
                </div>
              </label>
              <label
                className={`org-policy-item ${policyChecks.leavePolicy ? 'checked' : ''}`}
                onClick={() => handlePolicyToggle('leavePolicy')}
              >
                <input
                  type="checkbox"
                  checked={policyChecks.leavePolicy}
                  onChange={() => {}}
                />
                <div className="org-policy-info">
                  <span className="org-policy-icon leave">📅</span>
                  <div>
                    <span className="org-policy-name">Leave Policy</span>
                    <span className="org-policy-desc">Configure leave entitlement, accrual & encashment</span>
                  </div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="create-org-footer">
          <button className="btn-cancel-org" onClick={onClose}>Cancel</button>
          <button className="btn-create-org" onClick={handleCreate}>Create</button>
        </div>
      </div>
    </div>
  );
};

export default CreateOrganizationModal;
