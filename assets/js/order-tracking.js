// order-tracking.js - interactive Order Tracking behaviors
document.addEventListener('DOMContentLoaded', () => {
  initPage();
  attachActions();
});

const stepsSample = [
  { id:1, title:'Order Confirmed', desc:'Order placed and confirmed by warehouse.', time:'July 28, 2025, 10:00 AM', status:'completed' },
  { id:2, title:'Processing at Warehouse', desc:'Warehouse preparing items for shipment.', time:'July 29, 2025, 02:30 PM', status:'completed' },
  { id:3, title:'Dispatched', desc:'Order dispatched from warehouse.', time:'July 31, 2025, 09:00 AM', status:'completed' },
  { id:4, title:'In Transit', desc:'Order en route to distribution hub.', time:'August 1, 2025, 07:45 PM', status:'completed' },
  { id:5, title:'Out for Delivery', desc:'Courier has the order and is out for delivery.', time:'August 2, 2025, 08:30 AM', status:'active' },
  { id:6, title:'Delivered', desc:'Order delivered to recipient.', time:'Pending', status:'pending' },
];

const orderSample = {
  id:'#WZO-20250802-001',
  customer:'Retailer Solutions LLC',
  tracking:'WZ-AAA123456',
  carrier:'Warezo Logistics',
  est:'August 2, 2025 by 5:00 PM',
  phone:'01032238839',
  items:[
    { title:'Premium Organic Coffee Beans', qty:1, price:25.00, img:'/mnt/data/a0e4fcbf-5be9-450b-8810-767a24e795f8.png' },
    { title:'Artisanal Sourdough Bread', qty:2, price:5.95, img:'/mnt/data/90f4e2e8-16ed-42b6-b215-46ee2b23a32c.png' },
    { title:'Organic Green Apples (1kg)', qty:3, price:2.25, img:'/mnt/data/bd2cd4f5-9787-45a1-ba16-3f41abfbcd9e.png' }
  ]
};

function initPage(){
  // populate header/order meta
  document.getElementById('orderId').textContent = orderSample.id;
  document.getElementById('orderDate').textContent = formatDate(new Date());
  document.getElementById('orderStatusBadge').textContent = 'Out for Delivery';
  document.getElementById('trackingNumber').textContent = orderSample.tracking;
  document.getElementById('estimatedDelivery').textContent = orderSample.est;
  fillOrderItems();
  renderProgress(stepsSample);
  updateTotal();
}

function renderProgress(steps){
  const container = document.getElementById('progressContainer');
  container.innerHTML = '';
  steps.forEach(s => {
    const el = document.createElement('div');
    el.className = 'progress-step ' + (s.status==='completed' ? 'completed' : s.status==='active' ? 'active' : '');
    el.innerHTML = `
      <div class="step-icon">${s.status==='completed' ? '<i class="fas fa-check"></i>' : s.status==='active' ? '<i class="fas fa-truck"></i>' : '<i class="fas fa-box"></i>'}</div>
      <div class="flex-fill">
        <div class="step-title">${escapeHtml(s.title)}</div>
        <div class="small text-muted">${escapeHtml(s.desc)}</div>
        <div class="step-time mt-1">${escapeHtml(s.time)}</div>
      </div>
    `;
    // clicking on step shows toast/detail
    el.addEventListener('click', () => {
      showToast(`${s.title} — ${s.time}`);
      // toggle expanded state
      el.classList.toggle('expanded');
    });
    container.appendChild(el);
  });
}

function fillOrderItems(){
  const container = document.getElementById('orderItems');
  container.innerHTML = '';
  orderSample.items.forEach(it => {
    const div = document.createElement('div');
    div.className = 'order-item';
    div.innerHTML = `
      <img src="${it.img}" alt="${escapeHtml(it.title)}">
      <div class="meta">
        <div class="fw-semibold">${escapeHtml(it.title)}</div>
        <div class="small text-muted">Qty: ${it.qty} • EGP ${it.price.toFixed(2)}</div>
      </div>
      <div class="fw-bold">EGP ${(it.price * it.qty).toFixed(2)}</div>
    `;
    container.appendChild(div);
  });
}

function updateTotal(){
  const total = orderSample.items.reduce((s,i)=> s + i.price * i.qty, 0);
  document.getElementById('orderTotal').textContent = `EGP ${total.toFixed(2)}`;
}

/* Actions */
function attachActions(){
  document.getElementById('refreshBtn').addEventListener('click', () => {
    showToast('Refreshing tracking status...');
    // simulate status update
    setTimeout(() => {
      showToast('Status updated.');
      // in real app: fetch latest from API and re-render
    }, 900);
  });

  document.getElementById('contactCourier').addEventListener('click', () => {
    window.location.href = 'tel:' + orderSample.phone;
  });

  document.getElementById('viewInvoice').addEventListener('click', () => {
    // in demo: open a printable invoice (new window)
    const w = window.open('', '_blank');
    w.document.write(`<pre>Invoice for ${orderSample.id}\nTotal: ${orderSample.items.reduce((s,i)=>s+i.qty*i.price,0).toFixed(2)} EGP</pre>`);
    w.document.title = 'Invoice - ' + orderSample.id;
  });

  document.getElementById('searchOrder').addEventListener('input', (e) => {
    // demo: filter by order id / customer (only sample)
    const q = e.target.value.trim().toLowerCase();
    if(!q) {
      // show default
      return;
    }
    if(orderSample.id.toLowerCase().includes(q) || orderSample.customer.toLowerCase().includes(q)) {
      showToast('Order found: ' + orderSample.id);
    } else {
      showToast('No matching orders in demo data.');
    }
  });

  document.getElementById('logoutBtn').addEventListener('click', () => {
    if(confirm('Logout?')) window.location.href = 'login_signup_page.html';
  });
}

/* Utilities */
function showToast(msg){
  const elm = document.createElement('div');
  elm.className = 'position-fixed top-0 end-0 m-3 p-2 bg-dark text-white rounded shadow';
  elm.style.zIndex = 2000;
  elm.textContent = msg;
  document.body.appendChild(elm);
  setTimeout(()=> elm.classList.add('fade'), 20);
  setTimeout(()=> elm.remove(), 1800);
}

function formatDate(d){
  // human readable; use locale
  return d.toLocaleString(undefined, { year:'numeric', month:'long', day:'numeric' });
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, (m)=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
