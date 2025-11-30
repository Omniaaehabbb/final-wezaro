// orders.js - orders management UI
document.addEventListener('DOMContentLoaded', () => {
  initSidebarToggle();
  initOrders();
  initFilters();
  initBulkActions();
  initSelectAll();
});

const PAGE_SIZE = 6;
let currentPage = 1;
let orders = []; // will be initialized
let selectedOrders = new Set();

/* sample orders */
function seedOrders(){
  const img = '/mnt/data/a0e4fcbf-5be9-450b-8810-767a24e795f8.png';
  const sample = [
    { id: '#WZO-1234', customer: 'Fresh Foods Inc.', items: 12, total: 450.00, status: 'Delivered', date: '2024-07-28', products:[
      {title:'Organic Coffee', qty:2, price:25, img}, {title:'Sourdough', qty:1, price:5.95, img}
    ]},
    { id: '#WZO-1235', customer: 'Green Grocer', items: 5, total: 120.50, status: 'Pending', date: '2024-07-27', products:[
      {title:'Milk 1L', qty:5, price:3.5, img}
    ]},
    { id: '#WZO-1236', customer: 'Corner Store', items:8, total:210.00, status:'Delivered', date:'2024-07-27', products:[
      {title:'Apples', qty:8, price:2.25, img}
    ]},
    { id: '#WZO-1237', customer: 'Daily Mart', items:3, total:75.20, status:'Cancelled', date:'2024-07-26', products:[
      {title:'Bread', qty:3, price:5.95, img}
    ]},
    { id: '#WZO-1238', customer: 'Super Save', items:15, total:690.00, status:'Delivered', date:'2024-07-25', products:[
      {title:'Mixed Box', qty:15, price:46, img}
    ]},
    { id: '#WZO-1240', customer: 'Urban Market', items:6, total:320.00, status:'Processing', date:'2024-08-01', products:[
      {title:'Olive Oil', qty:3, price:12.5, img}
    ]},
    { id: '#WZO-1241', customer: 'Neighborhood Shop', items:2, total:45.00, status:'Dispatched', date:'2024-08-02', products:[
      {title:'Granola', qty:2, price:4.2, img}
    ]},
    { id: '#WZO-1242', customer: 'Metro Store', items:4, total:150.00, status:'Pending', date:'2024-08-03', products:[
      {title:'Cheddar', qty:4, price:8.5, img}
    ]},
  ];
  orders = sample;
}

function initOrders(){
  seedOrders();
  renderOrders();
  renderPagination();
  document.getElementById('ordersSearch').addEventListener('submit', (e) => {
    e.preventDefault();
    currentPage = 1; renderOrders(); renderPagination();
  });

  // modal action buttons
  document.getElementById('markDeliveredBtn').addEventListener('click', () => {
    const id = document.getElementById('orderDetailsModal').dataset.orderId;
    if(!id) return;
    updateOrderStatus(id, 'Delivered');
    const modal = bootstrap.Modal.getInstance(document.getElementById('orderDetailsModal'));
    modal.hide();
  });
  document.getElementById('cancelOrderBtn').addEventListener('click', () => {
    const id = document.getElementById('orderDetailsModal').dataset.orderId;
    if(!id) return;
    if(confirm('Cancel this order?')) {
      updateOrderStatus(id, 'Cancelled');
      const modal = bootstrap.Modal.getInstance(document.getElementById('orderDetailsModal'));
      modal.hide();
    }
  });
}

function renderOrders(){
  const tbody = document.querySelector('#ordersTable tbody');
  tbody.innerHTML = '';
  const filtered = getFilteredOrders();
  const start = (currentPage-1)*PAGE_SIZE;
  const page = filtered.slice(start, start+PAGE_SIZE);

  page.forEach((order, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input class="row-select" data-id="${order.id}" type="checkbox" ${selectedOrders.has(order.id)?'checked':''}></td>
      <td>${order.id}</td>
      <td>${order.customer}</td>
      <td>${order.items}</td>
      <td>EGP ${order.total.toFixed(2)}</td>
      <td>${statusHtml(order.status)}</td>
      <td>${order.date}</td>
      <td><button class="btn btn-sm btn-outline-secondary view-order" data-id="${order.id}">View</button></td>
    `;
    tbody.appendChild(tr);
  });

  // update count
  document.getElementById('ordersCount').textContent = filtered.length;

  // attach view listeners
  document.querySelectorAll('.view-order').forEach(btn => {
    btn.addEventListener('click', () => openOrderDetails(btn.dataset.id));
  });

  // attach row select listeners
  document.querySelectorAll('.row-select').forEach(cb => {
    cb.addEventListener('change', function(){
      const id = this.dataset.id;
      if(this.checked) selectedOrders.add(id); else selectedOrders.delete(id);
    });
  });
}

function statusHtml(status){
  const s = status.toLowerCase();
  if(s==='pending') return `<span class="badge-status badge-pending">Pending</span>`;
  if(s==='processing') return `<span class="badge-status badge-processing">Processing</span>`;
  if(s==='dispatched') return `<span class="badge-status badge-dispatched">Dispatched</span>`;
  if(s==='delivered') return `<span class="badge-status badge-delivered">Delivered</span>`;
  if(s==='cancelled') return `<span class="badge-status badge-cancelled">Cancelled</span>`;
  return `<span class="badge-status badge-secondary">${status}</span>`;
}

/* Pagination */
function renderPagination(){
  const total = getFilteredOrders().length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const container = document.getElementById('ordersPagination');
  container.innerHTML = '';
  for(let p=1;p<=pages;p++){
    const li = document.createElement('li');
    li.className = 'page-item' + (p===currentPage ? ' active' : '');
    li.innerHTML = `<a class="page-link" href="#">${p}</a>`;
    li.addEventListener('click', (e)=>{
      e.preventDefault();
      currentPage = p;
      renderOrders();
      renderPagination();
      window.scrollTo({ top: 200, behavior: 'smooth' });
    });
    container.appendChild(li);
  }
}

/* Filters */
function initFilters(){
  document.getElementById('applyOrdersFilter').addEventListener('click', ()=>{ currentPage=1; renderOrders(); renderPagination(); });
  document.getElementById('clearOrdersFilter').addEventListener('click', ()=>{
    document.getElementById('statusFilter').value = 'all';
    document.getElementById('dateFrom').value = '';
    document.getElementById('dateTo').value = '';
    currentPage = 1; renderOrders(); renderPagination();
  });
}

function getFilteredOrders(){
  const q = (document.getElementById('ordersQuery').value || '').toLowerCase();
  const status = document.getElementById('statusFilter').value;
  const from = document.getElementById('dateFrom').value;
  const to = document.getElementById('dateTo').value;

  return orders.filter(o=>{
    if(status !== 'all' && o.status.toLowerCase() !== status.toLowerCase()) return false;
    if(from && o.date < from) return false;
    if(to && o.date > to) return false;
    if(q && !(o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q))) return false;
    return true;
  });
}

/* order details modal */
function openOrderDetails(id){
  const order = orders.find(o=>o.id===id);
  if(!order) return alert('Order not found');
  const el = document.getElementById('orderDetailsContent');
  el.innerHTML = `
    <div class="d-flex justify-content-between mb-3">
      <div>
        <div class="small text-muted">Order</div>
        <div class="fw-bold">${order.id}</div>
        <div class="small text-muted">${order.customer}</div>
      </div>
      <div class="text-end">
        <div class="small text-muted">Status</div>
        <div>${statusHtml(order.status)}</div>
        <div class="small text-muted mt-2">Date: ${order.date}</div>
      </div>
    </div>
    <h6>Items</h6>
    <div>
      ${order.products.map(p=>`
        <div class="order-line">
          <img src="${p.img}" class="product-thumb" alt="${p.title}">
          <div class="flex-fill">
            <div class="fw-semibold">${p.title}</div>
            <div class="small text-muted">Qty: ${p.qty} • EGP ${p.price.toFixed(2)}</div>
          </div>
          <div class="text-end fw-bold">EGP ${(p.qty * p.price).toFixed(2)}</div>
        </div>
      `).join('')}
    </div>
    <div class="d-flex justify-content-end mt-3">
      <div class="text-end">
        <div class="small text-muted">Subtotal</div>
        <div class="fw-bold">EGP ${order.total.toFixed(2)}</div>
      </div>
    </div>
  `;
  const modal = new bootstrap.Modal(document.getElementById('orderDetailsModal'));
  document.getElementById('orderDetailsModal').dataset.orderId = id;
  modal.show();
}

function updateOrderStatus(id, status){
  const idx = orders.findIndex(o=>o.id===id);
  if(idx === -1) return;
  orders[idx].status = status;
  renderOrders();
  renderPagination();
  showToast(`Order ${id} marked as ${status}.`);
}

/* Bulk / export actions */
function initBulkActions(){
  document.getElementById('exportCsv').addEventListener('click', () => {
    const rows = getFilteredOrders().map(o => [o.id, o.customer, o.items, o.total, o.status, o.date].join(',')).join('\n');
    const csv = 'Order ID,Customer,Items,Total,Status,Date\n' + rows;
    downloadBlob(csv, 'orders-export.csv', 'text/csv');
  });

  document.getElementById('bulkConfirm').addEventListener('click', () => {
    if(selectedOrders.size === 0) return alert('Select orders first');
    selectedOrders.forEach(id => updateOrderStatus(id, 'Processing'));
    selectedOrders.clear();
    document.querySelectorAll('.row-select').forEach(cb => cb.checked = false);
    showToast('Selected orders confirmed (Processing).');
  });
}

/* Select all */
function initSelectAll(){
  const selectAll = document.getElementById('selectAll');
  if(!selectAll) return;
  selectAll.addEventListener('change', function(){
    const checks = document.querySelectorAll('.row-select');
    checks.forEach(cb => {
      cb.checked = this.checked;
      if(this.checked) selectedOrders.add(cb.dataset.id);
      else selectedOrders.delete(cb.dataset.id);
    });
  });
}

/* utilities */
function downloadBlob(content, filename, mime){
  const blob = new Blob([content], { type: mime || 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=> URL.revokeObjectURL(url), 5000);
}

function initSidebarToggle(){
  const toggle = document.getElementById('toggleSidebar');
  const sidebar = document.querySelector('.sidebar');
  if(!toggle || !sidebar) return;
  toggle.addEventListener('click', ()=> {
    sidebar.style.display = (sidebar.style.display === 'none') ? 'flex' : 'none';
  });
}

function showToast(msg){
  const elm = document.createElement('div');
  elm.className = 'position-fixed top-0 end-0 m-3 p-2 bg-success text-white rounded shadow';
  elm.style.zIndex = 2000; elm.textContent = msg;
  document.body.appendChild(elm);
  setTimeout(()=> elm.remove(), 1600);
}
