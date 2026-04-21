/* ═══════════════════════════════════════════════════════════
   PRODUCT DATA (same as product.js)
   ═══════════════════════════════════════════════════════════ */
const PRODUCTS = [
    { id: 1, name: "Arsenal Home Jersey 2024/25", category: "Home Kit", price: 2590, oldPrice: null, badge: "NEW", img: "../img/home-kit.png", placeholder: "C0001C/ffffff" },
    { id: 2, name: "Arsenal Away Jersey 2024/25", category: "Away Kit", price: 2590, oldPrice: null, badge: "NEW", img: "../img/away-kit.png", placeholder: "2a2a2a/ffffff" },
    { id: 3, name: "Arsenal Third Kit 2024/25", category: "Third Kit", price: 2590, oldPrice: null, badge: "LIMITED", img: "../img/lmited-kit.png", placeholder: "1a1a40/ffffff" },
    { id: 4, name: "Arsenal Training Top", category: "Training", price: 1290, oldPrice: 1890, badge: "SALE", img: "../img/training-kit.png", placeholder: "7A0010/ffffff" },
];

/* ═══════════════════════════════════════════════════════════
   CART STATE 
   ═══════════════════════════════════════════════════════════ */
function loadCart() {
    try { return JSON.parse(sessionStorage.getItem('arsenal_cart')) || []; }
    catch { return []; }
}

function saveCart(cart) {
    sessionStorage.setItem('arsenal_cart', JSON.stringify(cart));
}

let cart = loadCart();
if (cart.length === 0) {
    cart = [
        { id: 1, qty: 1 },
        { id: 4, qty: 2 },
    ];
    saveCart(cart);
}

/* ═══════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════ */
function fmt(n) { return '฿' + n.toLocaleString('th-TH'); }

function badgeClass(badge) {
    const map = { NEW: 'badge--new', SALE: 'badge--sale', LIMITED: 'badge--gold' };
    return map[badge] || '';
}

function getProduct(id) { return PRODUCTS.find(p => p.id === id); }

/* ═══════════════════════════════════════════════════════════
   RENDER
   ═══════════════════════════════════════════════════════════ */
const listEl = document.getElementById('cart-list');
const emptyEl = document.getElementById('cart-empty');
const countEl = document.getElementById('item-count');
const countHeaderEl = document.getElementById('item-count-header');
const subtotalEl = document.getElementById('summary-subtotal');
const totalEl = document.getElementById('summary-total');
const checkoutBtn = document.getElementById('checkout-btn');
const tmpl = document.getElementById('cart-item-template');

function render() {
    listEl.innerHTML = '';

    if (cart.length === 0) {
        emptyEl.classList.remove('hidden');
        checkoutBtn.disabled = true;
        countEl.textContent = '0 รายการ';
        if (countHeaderEl) countHeaderEl.textContent = '0';
        subtotalEl.textContent = fmt(0);
        totalEl.textContent = fmt(0);
        return;
    }

    emptyEl.classList.add('hidden');
    checkoutBtn.disabled = false;

    let subtotal = 0;
    let totalItems = 0;

    cart.forEach((entry, idx) => {
        const p = getProduct(entry.id);
        if (!p) return;

        const lineTotal = p.price * entry.qty;
        subtotal += lineTotal;
        totalItems += entry.qty;

        const node = tmpl.content.cloneNode(true);
        const item = node.querySelector('.cart-item');
        item.dataset.id = p.id;
        item.style.animationDelay = `${idx * 0.07}s`;

        // Image
        const img = node.querySelector('img');
        img.src = p.img;
        img.alt = p.name;
        img.onerror = () => {
            img.src = `https://placehold.co/300x400/${p.placeholder}?text=${encodeURIComponent(p.category)}`;
        };

        // Badge
        const badge = node.querySelector('.cart-item__badge');
        if (p.badge) {
            badge.textContent = p.badge;
            badge.classList.add(badgeClass(p.badge));
        } else {
            badge.classList.add('badge--hidden');
        }

        node.querySelector('.cart-item__category').textContent = p.category;
        node.querySelector('.cart-item__name').textContent = p.name;
        node.querySelector('.cart-item__price').textContent = fmt(lineTotal);
        node.querySelector('.qty-val').textContent = entry.qty;

        // Qty buttons
        const minusBtn = node.querySelector('.qty-btn--minus');
        const plusBtn = node.querySelector('.qty-btn--plus');
        minusBtn.disabled = entry.qty <= 1;
        plusBtn.disabled = entry.qty >= 10;

        minusBtn.addEventListener('click', () => changeQty(p.id, -1));
        plusBtn.addEventListener('click', () => changeQty(p.id, +1));

        // Remove
        node.querySelector('.cart-item__remove').addEventListener('click', () => confirmRemove(p.id, p.name));

        listEl.appendChild(node);
    });

    countEl.textContent = `${totalItems} รายการ`;
    if (countHeaderEl) countHeaderEl.textContent = totalItems;
    subtotalEl.textContent = fmt(subtotal);
    totalEl.textContent = fmt(subtotal);
}

/* ═══════════════════════════════════════════════════════════
   ACTIONS
   ═══════════════════════════════════════════════════════════ */
function changeQty(id, delta) {
    const entry = cart.find(e => e.id === id);
    if (!entry) return;
    const next = entry.qty + delta;
    if (next < 1 || next > 10) return;
    entry.qty = next;
    saveCart(cart);
    render();
    showToast(delta > 0 ? 'เพิ่มจำนวนสินค้าแล้ว' : 'ลดจำนวนสินค้าแล้ว');
}

function removeItem(id) {
    const p = getProduct(id);
    cart = cart.filter(e => e.id !== id);
    saveCart(cart);
    render();
    if (p) showToast(`ลบ "${p.name}" ออกจากตะกร้าแล้ว`);
}

/* ═══════════════════════════════════════════════════════════
   CONFIRM MODAL
   ═══════════════════════════════════════════════════════════ */
const modalOverlay = document.getElementById('modal-overlay');
const modalDesc = document.getElementById('modal-desc');
const modalConfirm = document.getElementById('modal-confirm');
const modalCancel = document.getElementById('modal-cancel');
let pendingRemoveId = null;

function confirmRemove(id, name) {
    pendingRemoveId = id;
    modalDesc.textContent = `ต้องการลบ "${name}" ออกจากตะกร้าหรือไม่?`;
    modalOverlay.classList.add('show');
}

modalConfirm.addEventListener('click', () => {
    if (pendingRemoveId !== null) {
        removeItem(pendingRemoveId);
        pendingRemoveId = null;
    }
    modalOverlay.classList.remove('show');
});

modalCancel.addEventListener('click', () => {
    pendingRemoveId = null;
    modalOverlay.classList.remove('show');
});

modalOverlay.addEventListener('click', e => {
    if (e.target === modalOverlay) {
        pendingRemoveId = null;
        modalOverlay.classList.remove('show');
    }
});

/* ═══════════════════════════════════════════════════════════
   CHECKOUT BUTTON
   ═══════════════════════════════════════════════════════════ */
checkoutBtn.addEventListener('click', () => {
    window.location.href = '../checkout/checkout.html';
});

/* ═══════════════════════════════════════════════════════════
   TOAST
   ═══════════════════════════════════════════════════════════ */
let toastTimer = null;
const toastEl = document.getElementById('toast');
const toastMsg = document.getElementById('toast-msg');

function showToast(msg) {
    toastMsg.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
}

render();