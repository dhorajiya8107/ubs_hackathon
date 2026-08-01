(function () {
  'use strict';

  function readList(key) {
    try {
      var value = JSON.parse(window.localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value : [];
    } catch (error) {
      return [];
    }
  }

  function normalise(value) {
    return String(value || '').trim().toLowerCase();
  }

  function applyProductSearchIcons() {
    document.querySelectorAll('.search-box .search-icon:not([data-product-icon])').forEach(function (icon) {
      icon.setAttribute('data-product-icon', 'search');
      icon.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">' +
        '<circle cx="10.8" cy="10.8" r="6.4" stroke="currentColor" stroke-width="1.8"/>' +
        '<path d="m15.6 15.6 4.2 4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
        '</svg>';
    });
  }

  function syncContactedInquiry(select) {
    var row = select.closest('tr');
    if (!row) return;
    var cells = row.querySelectorAll('td');
    var name = cells[0] ? cells[0].textContent.trim() : '';
    var companyName = cells[1] ? cells[1].textContent.trim() : '';
    var email = cells[3] ? cells[3].textContent.trim() : '';
    if (!companyName) return;

    var inquiries = readList('rg-sop-inquiries');
    var inquiry = inquiries.find(function (item) {
      return normalise(item.email) === normalise(email) &&
        normalise(item.company) === normalise(companyName);
    });
    if (!inquiry) return;

    inquiry.status = select.value;
    inquiry.statusUpdatedOn = new Date().toLocaleString('en-GB').replace(',', '');
    window.localStorage.setItem('rg-sop-inquiries', JSON.stringify(inquiries));
    if (select.value !== 'Contacted') return;

    var companies = readList('rg-sop-companies');
    var exists = companies.some(function (company) {
      return company.sourceInquiryId === inquiry.id ||
        normalise(company.companyName) === normalise(companyName);
    });
    if (exists) return;

    var nextId = companies.reduce(function (highest, company) {
      return Math.max(highest, Number(company.id) || 0);
    }, 0) + 1;
    companies.unshift({
      id: nextId,
      sourceInquiryId: inquiry.id,
      companyName: companyName,
      billingName: companyName,
      orgId: 'RG' + String(inquiry.id).padStart(8, '0'),
      owner: name,
      stage: 'Select Stage',
      category: '-',
      mrr: '₹0.00',
      activeEmp: 0,
      status: true,
      isPaid: false,
      autoBilling: false,
      paymentBarStatus: false,
      sopChecks: inquiry.sopChecks || {}
    });
    window.localStorage.setItem('rg-sop-companies', JSON.stringify(companies));
  }

  document.addEventListener('change', function (event) {
    if (event.target.matches('.status-select-cell')) syncContactedInquiry(event.target);
  });

  document.addEventListener('click', function (event) {
    var companyLink = event.target.closest('.company-name-cell a');
    if (!companyLink) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  applyProductSearchIcons();
  new MutationObserver(applyProductSearchIcons).observe(document.body, {
    childList: true,
    subtree: true
  });
}());
