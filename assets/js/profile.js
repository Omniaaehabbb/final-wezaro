// store_dashboard.js - Unified Dashboard + Profile Handling (updated)
// - safer selectors (null checks)
// - sidebar collapsed support
// - improved observer guards
// - small bugfixes for helpers

document.addEventListener('DOMContentLoaded', () => {
  initSidebarToggle();
  initLogout();
  initSearch();

  // مراقبة الـ content-area لتفعيل أي صفحة تم تحميلها ديناميكيًا
  observeContentArea();

  // Initial render if dashboard table present on load
  if (document.querySelector('#ordersTable')) renderOrdersTable();
});

/* ================================
   Sidebar Toggle
================================ */
function initSidebarToggle() {
  const toggle = document.getElementById('toggleSidebar');
  const sidebar = document.getElementById('sidebar');
  if (!toggle || !sidebar) return;

  toggle.addEventListener('click', () => {
    sidebar.classList.toggle("collapsed");
    // adjust main-area margin if needed
    const main = document.querySelector('.main-area');
    if (main) main.classList.toggle('sidebar-collapsed');
  });
}

/* ================================
   Logout
================================ */
function initLogout() {
  const btn = document.getElementById('logoutButton');
  if (!btn) return;

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Are you sure you want to logout?')) {
      try { localStorage.removeItem('loggedIn'); } catch {}
      window.location.href = 'login.html';
    }
  });
}

/* ================================
   Search (Dashboard Only)
================================ */
function initSearch() {
  const form = document.getElementById('searchForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('searchInput');
    const q = input ? (input.value || '').trim().toLowerCase() : '';
    const tbody = document.querySelector('#ordersTable tbody');
    if (!tbody) return;

    if (!q) return renderOrdersTable();

    const filtered = sampleOrders.filter(o =>
      (o.id || '').toLowerCase().includes(q) ||
      (o.customer || '').toLowerCase().includes(q)
    );

    tbody.innerHTML = '';
    filtered.forEach(order => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${order.id}</td>
        <td>${order.customer}</td>
        <td>${order.items}</td>
        <td>EGP ${order.total.toFixed(2)}</td>
        <td>${statusBadge(order.status)}</td>
        <td>${order.date}</td>
        <td><button class="btn btn-sm btn-outline-secondary view-order">View</button></td>
      `;
      tbody.appendChild(tr);
    });

    // re-bind view-order buttons
    bindViewOrderButtons();
  });
}

/* ================================
   Orders Table Data + Render
================================ */
const sampleOrders = [
  { id:'#WZO-1234', customer:'Fresh Foods Inc.', items:12, total:450.00, status:'Delivered', date:'2024-07-28' },
  { id:'#WZO-1235', customer:'Green Grocer', items:5, total:120.50, status:'Pending', date:'2024-07-27' },
  { id:'#WZO-1236', customer:'Corner Store', items:8, total:210.00, status:'Delivered', date:'2024-07-27' },
  { id:'#WZO-1237', customer:'Daily Mart', items:3, total:75.20, status:'Cancelled', date:'2024-07-26' },
  { id:'#WZO-1238', customer:'Super Save', items:15, total:690.00, status:'Delivered', date:'2024-07-25' },
];

function renderOrdersTable() {
  const tbody = document.querySelector('#ordersTable tbody');
  if (!tbody) return;

  tbody.innerHTML = '';
  sampleOrders.forEach(order => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${order.id}</td>
      <td>${order.customer}</td>
      <td>${order.items}</td>
      <td>EGP ${order.total.toFixed(2)}</td>
      <td>${statusBadge(order.status)}</td>
      <td>${order.date}</td>
      <td><button class="btn btn-sm btn-outline-secondary view-order">View</button></td>
    `;
    tbody.appendChild(tr);
  });

  bindViewOrderButtons();
}

function bindViewOrderButtons() {
  const buttons = Array.from(document.querySelectorAll('.view-order'));
  buttons.forEach((btn, idx) => {
    // If orders filtered, idx might not match sampleOrders index; instead read row id
    btn.removeEventListener('click', btn._listener || (()=>{}));
    const listener = () => {
      const tr = btn.closest('tr');
      const idCell = tr ? tr.querySelector('td') : null;
      const orderId = idCell ? idCell.textContent.trim() : null;
      alert(`Opening order ${orderId || '(unknown)'} — redirecting to details page (demo).`);
    };
    btn._listener = listener;
    btn.addEventListener('click', listener);
  });
}

function statusBadge(status) {
  if (status === 'Delivered') return `<span class="badge bg-success">${status}</span>`;
  if (status === 'Pending') return `<span class="badge bg-warning text-dark">${status}</span>`;
  if (status === 'Cancelled') return `<span class="badge bg-danger">${status}</span>`;
  return `<span class="badge bg-secondary">${status}</span>`;
}

/* ================================
   Observe content area for dynamic pages
================================ */
function observeContentArea() {
  const contentArea = document.getElementById('content-area');
  if (!contentArea) return;

  const observer = new MutationObserver(() => {
    // Dashboard table
    if (document.querySelector('#ordersTable')) renderOrdersTable();

    // Profile page
    if (document.querySelector('#avatarInput')) initProfilePage();
  });

  observer.observe(contentArea, { childList: true, subtree: true });
}

/* ================================
   Profile Page Handlers
================================ */
function initProfilePage() {
  // prevent double-init
  if (initProfilePage._inited) return;
  initProfilePage._inited = true;

  /** STORE INFO **/
  const storeForm = document.getElementById('storeForm');
  if (storeForm) {
    storeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const profile = getProfile();
      profile.storeName = safeVal('storeName');
      profile.email = safeVal('storeEmail');
      profile.phone = safeVal('storePhone');
      profile.website = safeVal('storeWebsite');
      profile.address = safeVal('storeAddress');
      saveProfile(profile);
      refreshProfileDisplay();
      showToast('Store info saved.');
    });
  }

  const resetBtn = document.getElementById('resetStore');
  if (resetBtn) resetBtn.addEventListener('click', loadProfileWithToast);

  /** PASSWORD **/
  const pwdForm = document.getElementById('passwordForm');
  if (pwdForm) pwdForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const current = safeVal('currentPassword');
    const newP = safeVal('newPassword');
    const confirm = safeVal('confirmNewPassword');
    if (!current || !newP || !confirm) return showToast('Fill all password fields.');
    if (newP !== confirm) return showToast('New passwords do not match.');

    const profile = getProfile();
    if (profile.passwordHash) {
      const currHash = await hashPassword(current);
      if (currHash !== profile.passwordHash) return showToast('Current password incorrect.');
    }

    profile.passwordHash = await hashPassword(newP);
    saveProfile(profile);
    pwdForm.reset();
    showToast('Password updated.');
  });

  /** AVATAR **/
  const uploadBtn = document.getElementById('uploadAvatarBtn');
  if (uploadBtn) uploadBtn.addEventListener('click', () => {
    const input = document.querySelector('#avatarInput');
    if (!input || !input.files.length) return showToast('Select an image first.');
    const reader = new FileReader();
    reader.onload = e => {
      const p = getProfile();
      p.avatar = e.target.result;
      saveProfile(p);
      refreshProfileDisplay();
      showToast('Avatar updated.');
    };
    reader.readAsDataURL(input.files[0]);
  });

  const removeBtn = document.getElementById('removeAvatarBtn');
  if (removeBtn) removeBtn.addEventListener('click', () => {
    if (!confirm('Remove avatar?')) return;
    const p = getProfile();
    p.avatar = null;
    saveProfile(p);
    refreshProfileDisplay();
    showToast('Avatar removed.');
  });

  /** PREFERENCES **/
  const savePrefsBtn = document.getElementById('savePrefs');
  if (savePrefsBtn) savePrefsBtn.addEventListener('click', () => {
    const p = getProfile();
    p.notifyOrders = safeChecked('notifyOrders');
    p.notifyShipments = safeChecked('notifyShipments');
    p.twoFactor = safeChecked('twoFactor');
    saveProfile(p);
    showToast('Preferences saved.');
  });

  /** EXPORT / DELETE **/
  const exportBtn = document.getElementById('exportProfile');
  if (exportBtn) exportBtn.addEventListener('click', () => {
    const json = JSON.stringify(getProfile(), null, 2);
    downloadBlob(json, 'profile.json', 'application/json');
  });

  const deleteBtn = document.getElementById('deleteAccount');
  if (deleteBtn) deleteBtn.addEventListener('click', () => {
    if (!confirm('Delete local profile data?')) return;
    localStorage.removeItem('warezo_profile');
    loadProfileWithToast();
  });

  // Load profile data into form
  loadProfileWithToast();
}

/* ================================
   Profile Helpers
================================ */
function qs(sel) { return document.querySelector(sel); }
function safeVal(id) {
  const el = document.getElementById(id);
  return el ? ((el.value || '').toString().trim()) : '';
}
function safeChecked(id) {
  const el = document.getElementById(id);
  return el ? !!el.checked : false;
}

function getProfile() {
  try {
    const raw = localStorage.getItem('warezo_profile');
    return raw ? JSON.parse(raw) : {
      avatar: null,
      storeName: 'RetailCo',
      email: 'retail@example.com',
      phone: '01032238839',
      website: '',
      address: '',
      notifyOrders: true,
      notifyShipments: true,
      twoFactor: false
    };
  } catch { return {}; }
}

function saveProfile(profile) {
  try { localStorage.setItem('warezo_profile', JSON.stringify(profile)); } catch {}
}

function loadProfileWithToast() {
  loadProfile();
  showToast('Profile loaded.');
}

function loadProfile() {
  const p = getProfile();
  safeSet('storeName', p.storeName);
  safeSet('storeEmail', p.email);
  safeSet('storePhone', p.phone);
  safeSet('storeWebsite', p.website);
  safeSet('storeAddress', p.address);

  safeSetChecked('notifyOrders', p.notifyOrders);
  safeSetChecked('notifyShipments', p.notifyShipments);
  safeSetChecked('twoFactor', p.twoFactor);

  refreshProfileDisplay();
}

function safeSet(id, value) {
  const el = document.getElementById(id);
  if (el) el.value = value || '';
}
function safeSetChecked(id, v) {
  const el = document.getElementById(id);
  if (el) el.checked = !!v;
}

function refreshProfileDisplay() {
  const p = getProfile();
  const defaultAvatar = "assets/img/default-avatar.png";
  const img = document.querySelector('#profileAvatar');
  if (img) img.src = p.avatar || defaultAvatar;

  const nameEl = document.querySelector('#profileNameDisplay');
  if (nameEl) nameEl.textContent = p.storeName || "RetailCo";
  const emailEl = document.querySelector('#profileEmailDisplay');
  if (emailEl) emailEl.textContent = p.email || "retail@example.com";
}

/* ================================
   Password Hash
================================ */
async function hashPassword(password) {
  const data = new TextEncoder().encode((password || '') + "warezo_salt");
  const hash = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2,'0')).join('');
}

/* ================================
   File Download
================================ */
function downloadBlob(content, name, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/* ================================
   Toast Notifications
================================ */
function showToast(msg) {
  const box = document.createElement('div');
  box.className = "position-fixed top-0 end-0 m-3 p-2 rounded text-white shadow";
  box.style.background = "#2563eb";
  box.style.zIndex = 2000;
  box.textContent = msg;
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 1600);
}

/* ================================
   Dynamic Page Loader
================================ */
function loadPage(page) {
  const content = document.getElementById("content-area");
  if (!content) return;
  content.innerHTML = "<div class='text-center py-5'>Loading...</div>";
  fetch(page)
    .then(res => res.text())
    .then(html => {
      content.innerHTML = html;
    })
    .catch(() => {
      content.innerHTML = "<div class='text-danger text-center py-5'>Failed to load page</div>";
    });
}
