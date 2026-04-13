/* ═══════════════════════════════════════════════════════
   main.js
   Handles: theme, navbar, animations, dashboard, modals
═══════════════════════════════════════════════════════ */

'use strict';

/* ─── Theme ─────────────────────────────────────────── */
const html = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeIcon   = document.getElementById('themeIcon');

function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  if (themeIcon) {
    themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  }
  localStorage.setItem('edupay-theme', theme);
}

// Initialize from storage
const savedTheme = localStorage.getItem('edupay-theme') || 'light';
applyTheme(savedTheme);

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
}

/* ─── Navbar scroll effect ────────────────────────── */
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });
}

/* ─── Mobile hamburger ────────────────────────────── */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
  // Close on link click
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

/* ─── Scroll animations (IntersectionObserver) ───── */
const featureCards = document.querySelectorAll('.feature-card');
if (featureCards.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => entry.target.classList.add('visible'), Number(delay));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  featureCards.forEach(card => observer.observe(card));
}

// Smooth nav link scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ════════════════════════════════════════════════════
   DASHBOARD PAGE LOGIC
════════════════════════════════════════════════════ */

/* ─── Sidebar ─── */
const sidebar        = document.getElementById('sidebar');
const menuBtn        = document.getElementById('menuBtn');
const sidebarClose   = document.getElementById('sidebarClose');
const sidebarOverlay = document.getElementById('sidebarOverlay');

function openSidebar() {
  sidebar?.classList.add('open');
  sidebarOverlay?.classList.add('open');
}
function closeSidebar() {
  sidebar?.classList.remove('open');
  sidebarOverlay?.classList.remove('open');
}
menuBtn?.addEventListener('click', openSidebar);
sidebarClose?.addEventListener('click', closeSidebar);
sidebarOverlay?.addEventListener('click', closeSidebar);

/* ─── Sidebar navigation ─── */
const sidebarLinks  = document.querySelectorAll('.sidebar-link[data-section]');
const dashSections  = document.querySelectorAll('.dash-section');
const breadcrumbText = document.getElementById('breadcrumbText');

const sectionLabels = {
  overview: 'Dashboard',
  fees: 'Fee Structure',
  payments: 'Payment History',
  profile: 'My Profile',
};

sidebarLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const section = link.dataset.section;

    // Active link
    sidebarLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');

    // Show section
    dashSections.forEach(s => s.classList.remove('active'));
    const target = document.getElementById(`section-${section}`);
    if (target) target.classList.add('active');

    // Breadcrumb
    if (breadcrumbText) breadcrumbText.textContent = sectionLabels[section] || section;

    // Populate payments on open
    if (section === 'payments') populatePayments();

    closeSidebar();
  });
});

/* ─── Notification Panel ─── */
const notifBtn   = document.getElementById('notifBtn');
const notifPanel = document.getElementById('notifPanel');
const notifClose = document.getElementById('notifClose');

notifBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  notifPanel?.classList.toggle('open');
});
notifClose?.addEventListener('click', () => notifPanel?.classList.remove('open'));
document.addEventListener('click', (e) => {
  if (!notifPanel?.contains(e.target) && e.target !== notifBtn) {
    notifPanel?.classList.remove('open');
  }
});

/* ─── Fee Table Filtering ─── */
const filterBtns = document.querySelectorAll('.filter-btn');
const feeRows    = document.querySelectorAll('#feeTable tbody tr');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    feeRows.forEach(row => {
      const status = row.dataset.status;
      const show = filter === 'all' || status === filter;
      row.style.display = show ? '' : 'none';
    });
  });
});

/* ─── Payment Modal ─── */
const payModal    = document.getElementById('payModal');
const modalClose  = document.getElementById('modalClose');
let currentMonth  = '';
let currentAmount = 0;

function openPayModal(month, amount) {
  currentMonth  = month;
  currentAmount = amount;
  const subtitle = document.getElementById('modalSubtitle');
  const amountEl = document.getElementById('modalAmount');
  if (subtitle) subtitle.textContent = `${month} — ₹${amount.toLocaleString('en-IN')}`;
  if (amountEl)  amountEl.textContent = `₹${amount.toLocaleString('en-IN')}`;
  payModal?.classList.add('open');
  document.body.style.overflow = 'hidden';
}
window.openPayModal = openPayModal;

function closePayModal() {
  payModal?.classList.remove('open');
  document.body.style.overflow = '';
  clearErrors();
}
modalClose?.addEventListener('click', closePayModal);
payModal?.addEventListener('click', (e) => {
  if (e.target === payModal) closePayModal();
});

/* ─── Payment Method Tabs ─── */
const payMethods = document.querySelectorAll('.pay-method');
const payForms   = document.querySelectorAll('.pay-form');

payMethods.forEach(method => {
  method.addEventListener('click', () => {
    payMethods.forEach(m => m.classList.remove('active'));
    method.classList.add('active');
    const val = method.querySelector('input')?.value;
    payForms.forEach(f => {
      f.classList.toggle('active', f.id === `form-${val}`);
    });
    clearErrors();
  });
});

/* Card number formatting */
const cardNumber = document.getElementById('cardNumber');
if (cardNumber) {
  cardNumber.addEventListener('input', () => {
    let v = cardNumber.value.replace(/\D/g, '').slice(0, 16);
    cardNumber.value = v.replace(/(.{4})/g, '$1 ').trim();
  });
}
const cardExpiry = document.getElementById('cardExpiry');
if (cardExpiry) {
  cardExpiry.addEventListener('input', () => {
    let v = cardExpiry.value.replace(/\D/g, '').slice(0, 4);
    if (v.length > 2) v = v.slice(0,2) + '/' + v.slice(2);
    cardExpiry.value = v;
  });
}
const cardCvv = document.getElementById('cardCvv');
if (cardCvv) {
  cardCvv.addEventListener('input', () => {
    cardCvv.value = cardCvv.value.replace(/\D/g, '').slice(0, 3);
  });
}

/* ─── Form Validation ─── */
function clearErrors() {
  document.querySelectorAll('.field-error').forEach(e => e.textContent = '');
}

function validatePayment() {
  clearErrors();
  const activeMethod = document.querySelector('.pay-method.active input')?.value;
  let valid = true;

  if (activeMethod === 'upi') {
    const upi = document.getElementById('upiId')?.value.trim();
    const upiError = document.getElementById('upiError');
    if (!upi) {
      if (upiError) upiError.textContent = 'Please enter your UPI ID';
      valid = false;
    } else if (!/^[\w.\-_]+@[a-z]+$/.test(upi)) {
      if (upiError) upiError.textContent = 'Invalid UPI ID format (e.g. name@upi)';
      valid = false;
    }
  }

  if (activeMethod === 'card') {
    const num  = document.getElementById('cardNumber')?.value.replace(/\s/g, '');
    const cvv  = document.getElementById('cardCvv')?.value;
    const name = document.getElementById('cardName')?.value.trim();
    const cardError = document.getElementById('cardError');
    const cvvError  = document.getElementById('cvvError');

    if (!num || num.length < 16) {
      if (cardError) cardError.textContent = 'Enter a valid 16-digit card number';
      valid = false;
    }
    if (!cvv || cvv.length < 3) {
      if (cvvError) cvvError.textContent = 'CVV must be 3 digits';
      valid = false;
    }
    if (!name) {
      if (cvvError && valid) cvvError.textContent = 'Cardholder name is required';
      valid = false;
    }
  }

  if (activeMethod === 'netbanking') {
    const bank = document.getElementById('bankSelect')?.value;
    if (!bank) {
      showToast('Please select a bank to continue', 'error');
      valid = false;
    }
  }

  return valid;
}

/* ─── Process Payment ─── */
let paidMonths = JSON.parse(localStorage.getItem('edupay-paid') || '[]');

function processPayment() {
  if (!validatePayment()) return;

  const btn = document.getElementById('confirmPayBtn');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
  }

  setTimeout(() => {
    // Mark row as paid in the table
    feeRows.forEach(row => {
      const monthCell = row.querySelector('.month-pill');
      if (monthCell?.textContent.includes(currentMonth.split(' ')[0])) {
        const statusCell = row.querySelector('.status-badge');
        const actionCell = row.querySelector('.action-btn');
        row.dataset.status = 'paid';
        if (statusCell) {
          statusCell.className = 'status-badge paid';
          statusCell.textContent = 'Paid';
        }
        if (actionCell) {
          actionCell.className = 'action-btn receipt';
          actionCell.innerHTML = '<i class="fas fa-download"></i> Receipt';
          actionCell.onclick = () => downloadReceipt(currentMonth);
        }
      }
    });

    // Save to localStorage
    if (!paidMonths.includes(currentMonth)) {
      paidMonths.push(currentMonth);
      localStorage.setItem('edupay-paid', JSON.stringify(paidMonths));
    }

    // Reset btn
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-lock"></i> Confirm & Pay Securely';
    }
    closePayModal();
    showToast(`Payment of ₹${currentAmount.toLocaleString('en-IN')} for ${currentMonth} successful! 🎉`);
  }, 1800);
}
window.processPayment = processPayment;

/* ─── Download Receipt ─── */
function downloadReceipt(month) {
  showToast(`Receipt for ${month} downloaded!`);
}
window.downloadReceipt = downloadReceipt;

/* ─── Toast ─── */
let toastTimer;
function showToast(msg, type = 'success') {
  const toast   = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  if (!toast) return;
  clearTimeout(toastTimer);
  if (toastMsg) toastMsg.textContent = msg;
  toast.querySelector('i').className = type === 'error'
    ? 'fas fa-exclamation-circle'
    : 'fas fa-check-circle';
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}

/* ─── Populate Payment History ─── */
const payments = [
  { month: 'April 2025',    type: 'Tuition + Sports', amount: 4500, date: 'Apr 08, 2025', txn: 'TXN202504080087' },
  { month: 'March 2025',    type: 'Tuition',          amount: 45000, date: 'Mar 09, 2025', txn: 'TXN202503090062' },
  { month: 'February 2025', type: 'Tuition + Lab',    amount: 35000, date: 'Feb 07, 2025', txn: 'TXN202502070043' },
  { month: 'January 2025',  type: 'Tuition + Library',amount: 4500, date: 'Jan 10, 2025', txn: 'TXN202501100019' },
  { month: 'December 2024', type: 'Tuition + Lab',    amount: 2500, date: 'Dec 09, 2024', txn: 'TXN202412090088' },
  { month: 'November 2024', type: 'Tuition',          amount: 4500, date: 'Nov 08, 2024', txn: 'TXN202411080071' },
  { month: 'October 2024',  type: 'Tuition + Sports', amount: 1500, date: 'Oct 10, 2024', txn: 'TXN202410100055' },
  { month: 'September 2024',type: 'Tuition + Library',amount: 6500, date: 'Sep 09, 2024', txn: 'TXN202409090034' },
];

function populatePayments() {
  const list = document.getElementById('paymentList');
  if (!list || list.children.length > 0) return;
  payments.forEach((p, i) => {
    const item = document.createElement('div');
    item.className = 'payment-item';
    item.style.animationDelay = `${i * 60}ms`;
    item.innerHTML = `
      <div class="payment-item-icon"><i class="fas fa-check-circle"></i></div>
      <div class="payment-item-body">
        <strong>${p.month} — ${p.type}</strong>
        <small>Paid on ${p.date}</small>
      </div>
      <div>
        <div class="payment-item-amount">+₹${p.amount.toLocaleString('en-IN')}</div>
        <div class="payment-item-txn">${p.txn}</div>
      </div>
    `;
    list.appendChild(item);
  });
}

/* ─── Save Profile ─── */
function saveProfile() {
  const name  = document.getElementById('profileName')?.value.trim();
  const email = document.getElementById('profileEmail')?.value.trim();
  const phone = document.getElementById('profilePhone')?.value.trim();

  if (!name)  return showToast('Name cannot be empty', 'error');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return showToast('Enter a valid email address', 'error');
  if (!phone) return showToast('Phone number is required', 'error');

  showToast('Profile updated successfully!');
}
window.saveProfile = saveProfile;

/* ─── Progress bar on load ─── */
window.addEventListener('load', () => {
  setTimeout(() => {
    const fill = document.querySelector('.progress-fill.animated');
    if (fill) fill.style.width = '66.7%';
  }, 600);
});

/* LOGIN SYSTEM - Allow Any User */
const loginForm = document.getElementById('loginForm');

if (loginForm) {
  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const pass  = document.getElementById('password').value.trim();

    // Basic validation (empty check)
    if (!email || !pass) {
      alert("Please fill all fields ⚠️");
      return;
    }

    // Save user (optional)
    localStorage.setItem("userEmail", email);

    alert("Login Successful ✅");

    // Redirect
    window.location.href = "dashboard.html";
  });
}

/* SHOW USER EMAIL */
const userEmail = localStorage.getItem("userEmail");
const userEl = document.getElementById("userEmail");

if (userEl && userEmail) {
  userEl.textContent = userEmail;
}
