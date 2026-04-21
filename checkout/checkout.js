/* ═══════════════════════════════════════════════════════════
   PRODUCT DATA
   ═══════════════════════════════════════════════════════════ */
const PRODUCTS = [
  { id: 1, name: "Arsenal Home Jersey 2024/25",  category: "Home Kit",  price: 2590, img: "../img/home-kit.png",     placeholder: "C0001C/ffffff" },
  { id: 2, name: "Arsenal Away Jersey 2024/25",  category: "Away Kit",  price: 2590, img: "../img/away-kit.png",     placeholder: "2a2a2a/ffffff" },
  { id: 3, name: "Arsenal Third Kit 2024/25",    category: "Third Kit", price: 2590, img: "../img/lmited-kit.png",   placeholder: "1a1a40/ffffff" },
  { id: 4, name: "Arsenal Training Top",         category: "Training",  price: 1290, img: "../img/training-kit.png", placeholder: "7A0010/ffffff" },
];

/* ═══════════════════════════════════════════════════════════
   LOAD CART
   ═══════════════════════════════════════════════════════════ */
function loadCart() {
  try { return JSON.parse(sessionStorage.getItem('arsenal_cart')) || []; }
  catch { return []; }
}

let cart = loadCart();
// Seed demo data if empty
if (cart.length === 0) {
  cart = [{ id: 1, qty: 1 }, { id: 4, qty: 2 }];
}

function fmt(n) { return '฿' + n.toLocaleString('th-TH'); }
function getProduct(id) { return PRODUCTS.find(p => p.id === id); }

/* ═══════════════════════════════════════════════════════════
   RENDER ORDER SUMMARY
   ═══════════════════════════════════════════════════════════ */
const orderItemsEl = document.getElementById('order-items');
const subtotalEl   = document.getElementById('order-subtotal');
const totalEl      = document.getElementById('order-total');

function renderSummary() {
  orderItemsEl.innerHTML = '';
  let subtotal = 0;

  cart.forEach(entry => {
    const p = getProduct(entry.id);
    if (!p) return;
    const line = p.price * entry.qty;
    subtotal += line;

    const div = document.createElement('div');
    div.className = 'order-item';
    div.innerHTML = `
      <img class="order-item__img" src="${p.img}" alt="${p.name}"
           onerror="this.src='https://placehold.co/112x144/${p.placeholder}?text=${encodeURIComponent(p.category)}'" />
      <div>
        <p class="order-item__name">${p.name}</p>
        <p class="order-item__meta">${p.category} · จำนวน ${entry.qty}</p>
      </div>
      <p class="order-item__price">${fmt(line)}</p>
    `;
    orderItemsEl.appendChild(div);
  });

  subtotalEl.textContent = fmt(subtotal);
  totalEl.textContent    = fmt(subtotal);
}

renderSummary();

/* ═══════════════════════════════════════════════════════════
   PAYMENT TABS
   ═══════════════════════════════════════════════════════════ */
let activeTab = 'credit';

document.getElementById('pay-tabs').addEventListener('click', e => {
  const btn = e.target.closest('.pay-tab');
  if (!btn) return;
  const tab = btn.dataset.tab;
  if (tab === activeTab) return;

  activeTab = tab;
  document.querySelectorAll('.pay-tab').forEach(b => b.classList.remove('pay-tab--active'));
  btn.classList.add('pay-tab--active');

  document.getElementById('panel-credit').classList.toggle('pay-panel--hidden', tab !== 'credit');
  document.getElementById('panel-paypal').classList.toggle('pay-panel--hidden', tab !== 'paypal');

  // Update CTA label
  document.getElementById('place-order-label').textContent =
    tab === 'paypal' ? 'ไปยัง PayPal' : 'ยืนยันและชำระเงิน';
});

/* ═══════════════════════════════════════════════════════════
   CARD NUMBER FORMATTING
   ═══════════════════════════════════════════════════════════ */
document.getElementById('card-number').addEventListener('input', function () {
  let v = this.value.replace(/\D/g, '').slice(0, 16);
  this.value = v.replace(/(.{4})/g, '$1 ').trim();
});

document.getElementById('card-expiry').addEventListener('input', function () {
  let v = this.value.replace(/\D/g, '').slice(0, 4);
  if (v.length >= 3) v = v.slice(0, 2) + ' / ' + v.slice(2);
  this.value = v;
});

document.getElementById('card-cvv').addEventListener('input', function () {
  this.value = this.value.replace(/\D/g, '').slice(0, 4);
});

document.getElementById('postcode').addEventListener('input', function () {
  this.value = this.value.replace(/\D/g, '').slice(0, 5);
});

document.getElementById('phone').addEventListener('input', function () {
  this.value = this.value.replace(/[^\d\-]/g, '').slice(0, 12);
});

/* ═══════════════════════════════════════════════════════════
   VALIDATION
   ═══════════════════════════════════════════════════════════ */
function setError(id, msg) {
  const el = document.getElementById('err-' + id);
  const input = document.getElementById(id);
  if (el) el.textContent = msg;
  if (input) input.classList.toggle('error', !!msg);
}

function clearErrors() {
  document.querySelectorAll('.field__err').forEach(el => el.textContent = '');
  document.querySelectorAll('.field__input').forEach(el => el.classList.remove('error'));
}

function validateShipping() {
  let ok = true;
  const req = [
    { id: 'first-name', label: 'ชื่อ' },
    { id: 'last-name',  label: 'นามสกุล' },
    { id: 'email',      label: 'อีเมล' },
    { id: 'phone',      label: 'เบอร์โทรศัพท์' },
    { id: 'address',    label: 'ที่อยู่' },
    { id: 'city',       label: 'เขต/อำเภอ' },
    { id: 'province',   label: 'จังหวัด' },
    { id: 'postcode',   label: 'รหัสไปรษณีย์' },
  ];

  req.forEach(({ id, label }) => {
    const val = document.getElementById(id).value.trim();
    if (!val) { setError(id, `กรุณากรอก${label}`); ok = false; }
    else setError(id, '');
  });

  // Email format
  const email = document.getElementById('email').value.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError('email', 'รูปแบบอีเมลไม่ถูกต้อง'); ok = false;
  }

  // Postcode
  const pc = document.getElementById('postcode').value.trim();
  if (pc && !/^\d{5}$/.test(pc)) {
    setError('postcode', 'รหัสไปรษณีย์ต้องเป็นตัวเลข 5 หลัก'); ok = false;
  }

  return ok;
}

function validatePayment() {
  if (activeTab === 'paypal') return true;
  let ok = true;

  const cardName = document.getElementById('card-name').value.trim();
  if (!cardName) { setError('card-name', 'กรุณากรอกชื่อบนบัตร'); ok = false; }

  const cardNum = document.getElementById('card-number').value.replace(/\s/g, '');
  if (!cardNum || cardNum.length < 16) { setError('card-number', 'หมายเลขบัตรไม่ถูกต้อง'); ok = false; }

  const expiry = document.getElementById('card-expiry').value.replace(/\s/g, '');
  if (!expiry || expiry.length < 4) { setError('card-expiry', 'กรุณากรอกวันหมดอายุ'); ok = false; }

  const cvv = document.getElementById('card-cvv').value.trim();
  if (!cvv || cvv.length < 3) { setError('card-cvv', 'กรุณากรอก CVV'); ok = false; }

  return ok;
}

/* ═══════════════════════════════════════════════════════════
   PLACE ORDER
   ═══════════════════════════════════════════════════════════ */
document.getElementById('place-order-btn').addEventListener('click', () => {
  clearErrors();
  const shipOk = validateShipping();
  const payOk  = validatePayment();

  if (!shipOk || !payOk) {
    showToast('กรุณากรอกข้อมูลให้ครบถ้วน');
    // Scroll to first error
    const firstErr = document.querySelector('.field__input.error');
    if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  if (cart.length === 0) { showToast('ตะกร้าสินค้าว่างเปล่า'); return; }

  // Show success
  const orderNo = Math.floor(Math.random() * 900000 + 100000);
  document.getElementById('success-order-no').textContent = orderNo;
  document.getElementById('success-overlay').classList.add('show');
  sessionStorage.removeItem('arsenal_cart');
});

/* ═══════════════════════════════════════════════════════════
   TOAST
   ═══════════════════════════════════════════════════════════ */
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ═══════════════════════════════════════════════════════════
   FOCUS STYLE — real-time field validation feedback
   ═══════════════════════════════════════════════════════════ */
document.querySelectorAll('.field__input').forEach(input => {
  input.addEventListener('blur', () => {
    if (input.required || input.value.trim()) {
      if (!input.value.trim()) input.classList.add('error');
      else input.classList.remove('error');
    }
  });
  input.addEventListener('input', () => {
    if (input.classList.contains('error') && input.value.trim()) {
      input.classList.remove('error');
      const errId = 'err-' + input.id;
      const errEl = document.getElementById(errId);
      if (errEl) errEl.textContent = '';
    }
  });
});