/* ─── STARS ──────────────────────────────────────────────────── */
const starsEl = document.getElementById('stars');
const rating = 4.8;
for (let i = 1; i <= 5; i++) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    const filled = i <= Math.floor(rating);
    const half = !filled && i === Math.ceil(rating) && rating % 1 >= 0.5;
    svg.innerHTML = `<polygon points="12,2 15.1,8.6 22,9.5 17,14.1 18.2,21 12,17.8 5.8,21 7,14.1 2,9.5 8.9,8.6" fill="${filled || half ? '#C8A96E' : 'none'}" stroke="#C8A96E" stroke-width="1.5"/>`;
    starsEl.appendChild(svg);
}

/* ─── SIZE SELECTION ─────────────────────────────────────────── */
let selectedSize = 'L';
document.getElementById('size-grid').addEventListener('click', e => {
    const btn = e.target.closest('.size-btn');
    if (!btn || btn.classList.contains('disabled')) return;
    document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedSize = btn.dataset.size;
});

/* ─── QUANTITY ───────────────────────────────────────────────── */
let qty = 1;
const qtyVal = document.getElementById('qty-val');

document.getElementById('qty-minus').addEventListener('click', () => {
    if (qty > 1) { qty--; qtyVal.textContent = qty; }
});

document.getElementById('qty-plus').addEventListener('click', () => {
    if (qty < 10) { qty++; qtyVal.textContent = qty; }
});

/* ─── ADD TO CART ────────────────────────────────────────────── */
let cartCount = 0;
document.getElementById('add-to-cart-btn').addEventListener('click', () => {
    cartCount += qty;
    showToast(`เพิ่ม ${qty} ชิ้น (ไซส์ ${selectedSize}) ลงตะกร้าแล้ว`);
});

/* ─── WISHLIST ───────────────────────────────────────────────── */
const wishBtn = document.getElementById('wish-btn');
let wished = false;
wishBtn.addEventListener('click', () => {
    wished = !wished;
    wishBtn.classList.toggle('active', wished);
    showToast(wished ? 'เพิ่มในรายการโปรดแล้ว' : 'นำออกจากรายการโปรดแล้ว');
});

/* ─── TOAST ──────────────────────────────────────────────────── */
let toastTimer = null;
function showToast(msg) {
    const toast = document.getElementById('toast');
    document.getElementById('toast-msg').textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

/* ─── ACCORDION ──────────────────────────────────────────────── */
document.querySelectorAll('.accordion__head').forEach(head => {
    head.addEventListener('click', () => {
        const item = head.closest('.accordion__item');
        item.classList.toggle('open');
    });
});

/* ─── SIZE GUIDE MODAL ───────────────────────────────────────── */
const overlay = document.getElementById('modal-overlay');
document.getElementById('size-guide-btn').addEventListener('click', () => overlay.classList.add('show'));
document.getElementById('modal-close').addEventListener('click', () => overlay.classList.remove('show'));
overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('show'); });