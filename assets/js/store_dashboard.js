// store_dashboard.js - interactive dashboard behaviors
document.addEventListener('DOMContentLoaded', () => {
  initSidebarToggle();
  renderOrdersTable();
  initLogout();
  initSearch();
});

/* Sidebar toggle for small screens */
function initSidebarToggle() {
  const toggle = document.getElementById('toggleSidebar');
  const sidebar = document.getElementById('sidebar');
  if (!toggle || !sidebar) return;

  toggle.addEventListener('click', () => {
    // Toggle visibility of the sidebar
    sidebar.classList.toggle('active');
  });
}

/* Sample orders data and table rendering */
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

  tbody.innerHTML = '';  // Clear existing rows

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

  // Add listeners for view buttons
  document.querySelectorAll('.view-order').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const order = sampleOrders[idx];
      alert(`Opening order ${order.id} — redirecting to details page (demo).`);
      // In real app: window.location.href = `order-details.html?id=${order.id}`
    });
  });
}

/* Status Badge: Displays color-coded badges for order status */
function statusBadge(status) {
  if (status === 'Delivered') return `<span class="badge bg-success">${status}</span>`;
  if (status === 'Pending') return `<span class="badge bg-warning text-dark">${status}</span>`;
  if (status === 'Cancelled') return `<span class="badge bg-danger">${status}</span>`;
  return `<span class="badge bg-secondary">${status}</span>`;
}

/* Logout behavior (demo) */
function initLogout() {
  const btn = document.getElementById('logoutButton');
  if (!btn) return;

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('loggedIn');
      // redirect to login (demo)
      window.location.href = 'login.html';
    }
  });
}

/* Simple search filter */
function initSearch() {
  const form = document.getElementById('searchForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = document.getElementById('searchInput').value.trim().toLowerCase();

    if (!q) return renderOrdersTable();  // If no search term, render all orders

    const filtered = sampleOrders.filter(o => o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q));

    const tbody = document.querySelector('#ordersTable tbody');
    tbody.innerHTML = '';  // Clear current table rows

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
  });
}
