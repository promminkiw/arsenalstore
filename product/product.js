/* ═══════════════════════════════════════════════════════════
   PRODUCT DATA
   ═══════════════════════════════════════════════════════════ */
const PRODUCTS = [
    { id: 1, name: "Arsenal Home Jersey 2024/25", category: "Home Kit", price: 2590, oldPrice: null, badge: "NEW", img: "../img/home-kit.png", placeholder: "C0001C/ffffff" },
    { id: 2, name: "Arsenal Away Jersey 2024/25", category: "Away Kit", price: 2590, oldPrice: null, badge: "NEW", img: "../img/away-kit.png", placeholder: "2a2a2a/ffffff" },
    { id: 3, name: "Arsenal Third Kit 2024/25", category: "Third Kit", price: 2590, oldPrice: null, badge: "LIMITED", img: "../img/lmited-kit.png", placeholder: "1a1a40/ffffff" },
    { id: 4, name: "Arsenal Training Top", category: "Training", price: 1290, oldPrice: 1890, badge: "SALE", img: "../img/training-kit.png", placeholder: "7A0010/ffffff" },
    { id: 5, name: "Arsenal Home Jersey 2024/25", category: "Home Kit", price: 2590, oldPrice: null, badge: "NEW", img: "../img/home-kit.png", placeholder: "C0001C/ffffff" },
    { id: 6, name: "Arsenal Away Jersey 2024/25", category: "Away Kit", price: 2590, oldPrice: null, badge: "NEW", img: "../img/away-kit.png", placeholder: "2a2a2a/ffffff" },
    { id: 7, name: "Arsenal Third Kit 2024/25", category: "Third Kit", price: 2590, oldPrice: null, badge: "LIMITED", img: "../img/lmited-kit.png", placeholder: "1a1a40/ffffff" },
    { id: 8, name: "Arsenal Training Top", category: "Training", price: 1290, oldPrice: 1890, badge: "SALE", img: "../img/training-kit.png", placeholder: "7A0010/ffffff" },
];

/* ═══════════════════════════════════════════════════════════
   STATE
   ═══════════════════════════════════════════════════════════ */
let state = {
    query: "",
    category: "all",
    sort: "default",
};

/* ═══════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════ */
function formatPrice(n) {
    return "฿" + n.toLocaleString("th-TH");
}

function badgeClass(badge) {
    if (!badge) return "";
    const map = { NEW: "new", SALE: "sale", LIMITED: "gold" };
    return `card__badge--${map[badge] || "new"}`;
}

function getFiltered() {
    let list = [...PRODUCTS];

    if (state.query) {
        const q = state.query.toLowerCase();
        list = list.filter(p =>
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
        );
    }

    if (state.category !== "all") {
        list = list.filter(p => p.category === state.category);
    }

    if (state.sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (state.sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (state.sort === "name-asc") list.sort((a, b) => a.name.localeCompare(b.name));

    return list;
}

/* ═══════════════════════════════════════════════════════════
   RENDER
   ═══════════════════════════════════════════════════════════ */
function render() {
    const filtered = getFiltered();
    const grid = document.getElementById("product-grid");
    const empty = document.getElementById("empty-state");
    const count = document.getElementById("result-count");
    const tmpl = document.getElementById("card-template");

    count.textContent = filtered.length;
    grid.innerHTML = "";

    if (filtered.length === 0) {
        empty.style.display = "flex";
        return;
    }

    empty.style.display = "none";

    filtered.forEach((p, i) => {
        const card = tmpl.content.cloneNode(true);

        // Animation delay
        card.querySelector("a").style.animationDelay = `${i * 0.05}s`;

        // Image
        const img = card.querySelector("img");
        img.src = p.img;
        img.alt = p.name;
        img.onerror = () => {
            img.src = `https://placehold.co/400x533/${p.placeholder}?text=${encodeURIComponent(p.category)}`;
        };

        // Badge
        const badge = card.querySelector(".card__badge");
        if (p.badge) {
            badge.textContent = p.badge;
            badge.classList.add(badgeClass(p.badge));
        } else {
            badge.remove();
        }

        // Text
        card.querySelector(".card__category").textContent = p.category;
        card.querySelector(".card__name").textContent = p.name;
        card.querySelector(".card__price--current").textContent = formatPrice(p.price);

        // Old price
        const oldPriceEl = card.querySelector(".card__price--old");
        if (p.oldPrice) {
            oldPriceEl.textContent = formatPrice(p.oldPrice);
        } else {
            oldPriceEl.remove();
        }

        grid.appendChild(card);
    });
}

/* ═══════════════════════════════════════════════════════════
   EVENTS
   ═══════════════════════════════════════════════════════════ */
const searchInput = document.getElementById("search-input");
const clearBtn = document.getElementById("clear-btn");
const resetBtn = document.getElementById("reset-btn");
const sortSelect = document.getElementById("sort-select");

searchInput.addEventListener("input", () => {
    state.query = searchInput.value.trim();
    clearBtn.classList.toggle("visible", state.query.length > 0);
    render();
});

clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    state.query = "";
    clearBtn.classList.remove("visible");
    searchInput.focus();
    render();
});

document.getElementById("filter-pills").addEventListener("click", (e) => {
    const pill = e.target.closest(".pill");
    if (!pill) return;
    document.querySelectorAll(".pill").forEach(p => p.classList.remove("pill--active"));
    pill.classList.add("pill--active");
    state.category = pill.dataset.cat;
    render();
});

sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    render();
});

resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    state = { query: "", category: "all", sort: "default" };
    sortSelect.value = "default";
    clearBtn.classList.remove("visible");
    document.querySelectorAll(".pill").forEach(p => p.classList.remove("pill--active"));
    document.querySelector('.pill[data-cat="all"]').classList.add("pill--active");
    render();
});

render();