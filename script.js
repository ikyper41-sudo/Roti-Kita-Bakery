// Ganti dengan nomor WhatsApp toko: format 62, tanpa tanda + atau spasi.
const NOMOR_WHATSAPP = "628XXXXXXXXXX";

const menuBtn = document.getElementById("menu-btn");
const navLinks = document.getElementById("nav-links");
const menuBtnIcon = menuBtn?.querySelector("i");

if (menuBtn && navLinks && menuBtnIcon) {
  menuBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuBtnIcon.className = isOpen ? "ri-close-line" : "ri-menu-3-line";
    menuBtn.setAttribute("aria-expanded", String(isOpen));
    menuBtn.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
  });

  navLinks.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuBtnIcon.className = "ri-menu-3-line";
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Buka menu");
  });
}

const scrollRevealOption = { distance: "35px", origin: "bottom", duration: 850 };
if (typeof ScrollReveal !== "undefined") {
  ScrollReveal().reveal(".header__top", { ...scrollRevealOption, delay: 250 });
  ScrollReveal().reveal(".header__content h1", { ...scrollRevealOption, delay: 350 });
  ScrollReveal().reveal(".header__content p", { ...scrollRevealOption, delay: 450 });
  ScrollReveal().reveal(".header__btns", { ...scrollRevealOption, delay: 550 });
  ScrollReveal().reveal(".header__card", { ...scrollRevealOption, delay: 650, interval: 150 });
  ScrollReveal().reveal(".header__image__footer", { ...scrollRevealOption, delay: 700 });
  // Kartu menu tidak dianimasikan dengan ScrollReveal agar semua produk
  // langsung terlihat dan tidak tertinggal dalam keadaan tersembunyi.
  ScrollReveal().reveal(".service__card", { ...scrollRevealOption, interval: 180 });
  ScrollReveal().reveal(".banner__image img", { ...scrollRevealOption, origin: "right" });
  ScrollReveal().reveal(".banner__content .section__header", { ...scrollRevealOption, delay: 250 });
  ScrollReveal().reveal(".banner__content p", { ...scrollRevealOption, delay: 350 });
  ScrollReveal().reveal(".banner__btn", { ...scrollRevealOption, delay: 450 });
  ScrollReveal().reveal(".customer__image img", { ...scrollRevealOption, origin: "left" });
}

const CART_STORAGE_KEY = "rotiKitaBasket_v1";
const keranjang = [];
const basketPieces = [];
let selectedPieceId = null;
let nextPieceId = 1;
let highestZ = 1;
const formatRupiah = (angka) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0
}).format(angka);

const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const checkoutOrderItems = document.getElementById("checkout-order-items");
const cartCount = document.getElementById("cart-count");
const basketCount = document.getElementById("basket-count");
const basketArea = document.querySelector(".wood-basket");
const cartOverlay = document.getElementById("cart-overlay");
const openCartButton = document.getElementById("open-cart");
const closeCartButton = document.getElementById("close-cart");
const navOpenCart = document.getElementById("nav-open-cart");
const menuOpenCart = document.getElementById("menu-open-cart");

function tampilkanPeringatanKeranjangKosong() {
  // Hindari membuat dialog ganda jika tombol ditekan berulang.
  if (document.getElementById("empty-cart-notice")) return;

  const notice = document.createElement("div");
  notice.id = "empty-cart-notice";
  notice.className = "empty-cart-notice";
  notice.setAttribute("role", "alertdialog");
  notice.setAttribute("aria-modal", "true");
  notice.setAttribute("aria-labelledby", "empty-cart-title");
  notice.setAttribute("aria-describedby", "empty-cart-message");

  notice.innerHTML = `
    <div class="empty-cart-notice__panel">
      <button class="empty-cart-notice__close" type="button" aria-label="Tutup">×</button>
      <div class="empty-cart-notice__icon" aria-hidden="true">
        <i class="ri-shopping-basket-2-line"></i>
      </div>
      <span class="empty-cart-notice__eyebrow">KERANJANG ROTI</span>
      <h3 id="empty-cart-title">Keranjangmu masih kosong</h3>
      <p id="empty-cart-message">Yuk, pilih roti favoritmu terlebih dahulu. Setelah itu kamu bisa melanjutkan checkout dengan mudah.</p>
      <button class="btn empty-cart-notice__action" type="button">
        Pilih Roti <i class="ri-arrow-right-line"></i>
      </button>
    </div>
  `;

  document.body.appendChild(notice);
  document.body.classList.add("empty-cart-notice-open");

  const closeNotice = () => {
    notice.classList.add("is-closing");
    document.body.classList.remove("empty-cart-notice-open");
    window.setTimeout(() => notice.remove(), 180);
  };

  notice.querySelector(".empty-cart-notice__close")?.addEventListener("click", closeNotice);
  notice.querySelector(".empty-cart-notice__action")?.addEventListener("click", () => {
    closeNotice();
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  notice.addEventListener("click", (event) => {
    if (event.target === notice) closeNotice();
  });

  const handleEscape = (event) => {
    if (event.key === "Escape") {
      closeNotice();
      document.removeEventListener("keydown", handleEscape);
    }
  };
  document.addEventListener("keydown", handleEscape);
  notice.querySelector(".empty-cart-notice__action")?.focus();
}

function bukaKeranjang() {
  if (!cartOverlay) return;

  // Jangan izinkan checkout dibuka jika belum ada produk di keranjang.
  if (keranjang.length === 0 || keranjang.every((item) => !item.jumlah || item.jumlah <= 0)) {
    tampilkanPeringatanKeranjangKosong();
    return;
  }

  cartOverlay.hidden = false;
  cartOverlay.classList.remove("is-closing");
  cartOverlay.setAttribute("aria-hidden", "false");
  openCartButton?.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
  closeCartButton?.focus();
}
function tutupKeranjang() {
  if (!cartOverlay || cartOverlay.hidden) return;
  cartOverlay.classList.add("is-closing");
  cartOverlay.setAttribute("aria-hidden", "true");
  openCartButton?.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
  window.setTimeout(() => {
    cartOverlay.hidden = true;
    cartOverlay.classList.remove("is-closing");
    openCartButton?.focus();
  }, 300);
}
openCartButton?.addEventListener("click", bukaKeranjang);
[navOpenCart, menuOpenCart].forEach((link) => link?.addEventListener("click", (event) => {
  event.preventDefault();
  bukaKeranjang();
  navLinks?.classList.remove("open");
  if (menuBtnIcon) menuBtnIcon.className = "ri-menu-3-line";
  menuBtn?.setAttribute("aria-expanded", "false");
}));
closeCartButton?.addEventListener("click", tutupKeranjang);
cartOverlay?.addEventListener("click", (event) => { if (event.target === cartOverlay) tutupKeranjang(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape") tutupKeranjang(); });

function saveBasketState() {
  if (!cartItems) return;
  const area = cartItems.getBoundingClientRect();
  const state = {
    products: keranjang,
    pieces: basketPieces.map((piece) => ({
      id: piece.id,
      nama: piece.nama,
      harga: piece.harga,
      img: piece.img,
      xRatio: area.width ? piece.x / area.width : 0.5,
      yRatio: area.height ? piece.y / area.height : 0.5,
      z: Number(piece.node?.style.zIndex || 1)
    })),
    nextPieceId,
    highestZ
  };
  try { localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state)); }
  catch (error) { console.warn("Keranjang tidak dapat disimpan di browser:", error); }
}

function loadBasketState() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return null;
    const state = JSON.parse(raw);
    if (!state || !Array.isArray(state.products) || !Array.isArray(state.pieces)) return null;
    return state;
  } catch (error) {
    console.warn("Data keranjang tersimpan tidak dapat dibaca:", error);
    return null;
  }
}

function updateCartTotals() {
  const jumlah = keranjang.reduce((sum, item) => sum + item.jumlah, 0);
  const total = keranjang.reduce((sum, item) => sum + item.harga * item.jumlah, 0);
  if (cartCount) cartCount.textContent = jumlah;
  if (basketCount) basketCount.textContent = jumlah;
  if (cartTotal) cartTotal.textContent = formatRupiah(total);
  renderCheckoutOrderItems();
}

function renderCheckoutOrderItems() {
  if (!checkoutOrderItems) return;
  if (!keranjang.length) {
    checkoutOrderItems.innerHTML = '<p class="checkout-order__empty">Belum ada menu yang dipilih.</p>';
    return;
  }
  checkoutOrderItems.innerHTML = keranjang.map((item) => `
    <div class="checkout-order__row">
      <div class="checkout-order__info">
        <strong>${item.nama}</strong>
        <span>${formatRupiah(item.harga)} / pcs</span>
        <b>${formatRupiah(item.harga * item.jumlah)}</b>
      </div>
      <div class="checkout-order__qty" aria-label="Jumlah ${item.nama}">
        <button type="button" data-cart-action="minus" data-product="${encodeURIComponent(item.nama)}" aria-label="Kurangi ${item.nama}">−</button>
        <span>${item.jumlah}</span>
        <button type="button" data-cart-action="plus" data-product="${encodeURIComponent(item.nama)}" aria-label="Tambah ${item.nama}">+</button>
      </div>
    </div>
  `).join("");
}

checkoutOrderItems?.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-cart-action]");
  if (!button) return;
  const nama = decodeURIComponent(button.dataset.product || "");
  const item = keranjang.find((produk) => produk.nama === nama);
  if (!item) return;

  if (button.dataset.cartAction === "plus") {
    const existingPiece = basketPieces.find((piece) => piece.nama === nama);
    createBasketPiece({ nama: item.nama, harga: item.harga, img: existingPiece?.img || "" });
    item.jumlah += 1;
  } else {
    const piece = [...basketPieces].reverse().find((entry) => entry.nama === nama);
    if (piece) {
      const index = basketPieces.findIndex((entry) => entry.id === piece.id);
      if (index >= 0) basketPieces.splice(index, 1);
      piece.node.remove();
    }
    item.jumlah -= 1;
    if (item.jumlah <= 0) keranjang.splice(keranjang.indexOf(item), 1);
  }
  selectedPieceId = null;
  updateCartTotals();
  saveBasketState();
});
function clampPiece(piece, x, y) {
  const area = cartItems.getBoundingClientRect();
  const node = piece.node;
  const halfW = node.offsetWidth / 2;
  const halfH = node.offsetHeight / 2;
  const minX = halfW;
  const maxX = Math.max(halfW, area.width - halfW);
  const minY = halfH;
  const maxY = Math.max(halfH, area.height - halfH);
  return {
    x: Math.min(maxX, Math.max(minX, x)),
    y: Math.min(maxY, Math.max(minY, y))
  };
}
function setPiecePosition(piece, x, y) {
  const bounded = clampPiece(piece, x, y);
  piece.x = bounded.x;
  piece.y = bounded.y;
  piece.node.style.left = `${piece.x}px`;
  piece.node.style.top = `${piece.y}px`;
}
function selectPiece(piece) {
  selectedPieceId = piece.id;
  basketPieces.forEach((entry) => {
    const button = entry.node.querySelector(".basket-product__image");
    const remove = entry.node.querySelector(".basket-product__remove");
    const selected = entry.id === selectedPieceId;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
    remove.setAttribute("aria-hidden", String(!selected));
  });
}
function removePiece(pieceId) {
  const index = basketPieces.findIndex((piece) => piece.id === pieceId);
  if (index < 0) return;
  const [piece] = basketPieces.splice(index, 1);
  piece.node.remove();
  const product = keranjang.find((item) => item.nama === piece.nama);
  if (product) {
    product.jumlah -= 1;
    if (product.jumlah <= 0) keranjang.splice(keranjang.indexOf(product), 1);
  }
  selectedPieceId = null;
  renderKeranjang();
  saveBasketState();
}
function createBasketPiece(product, savedPiece = null) {
  const piece = {
    id: nextPieceId++, nama: product.nama, harga: product.harga,
    img: product.img, x: 0, y: 0, node: null
  };
  const node = document.createElement("div");
  node.className = "basket-product";
  node.dataset.pieceId = piece.id;
  node.style.zIndex = String(savedPiece?.z || ++highestZ);
  highestZ = Math.max(highestZ, Number(node.style.zIndex));
  node.innerHTML = `
    <button class="basket-product__image" type="button" aria-label="Pilih ${product.nama}" aria-pressed="false">
      <img src="${product.img}" alt="${product.nama}" draggable="false">
      <span class="basket-product__remove" aria-hidden="true" aria-label="Keluarkan produk">×</span>
    </button>`;
  piece.node = node;
  cartItems.appendChild(node);
  const area = cartItems.getBoundingClientRect();
  // Sebar posisi awal di area bagian dalam keranjang; pengguna bebas memindahkannya.
  const count = basketPieces.length;
  const spots = [
    [.30,.48],[.52,.40],[.70,.55],[.43,.65],[.62,.68],[.25,.68],
    [.76,.38],[.50,.52],[.36,.35],[.65,.32]
  ];
  const spot = spots[count % spots.length];
  const initialX = savedPiece ? area.width * savedPiece.xRatio : area.width * spot[0];
  const initialY = savedPiece ? area.height * savedPiece.yRatio : area.height * spot[1];
  setPiecePosition(piece, initialX, initialY);
  basketPieces.push(piece);
  attachPieceInteraction(piece);
}
function attachPieceInteraction(piece) {
  const node = piece.node;
  const button = node.querySelector(".basket-product__image");
  const remove = node.querySelector(".basket-product__remove");
  let pointerStart = null;
  let moved = false;
  node.addEventListener("pointerdown", (event) => {
    if (event.target === remove) return;
    event.preventDefault();
    selectPiece(piece);
    node.classList.add("is-dragging");
    // Naikkan roti yang sedang dipindahkan ke lapisan paling atas.
    highestZ += 1;
    node.style.zIndex = String(highestZ);
    pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY, left: piece.x, top: piece.y };
    moved = false;
    if (node.setPointerCapture) {
      try { node.setPointerCapture(event.pointerId); } catch (_) {}
    }
  });
  node.addEventListener("pointermove", (event) => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    setPiecePosition(piece, pointerStart.left + dx, pointerStart.top + dy);
  });
  const finish = (event) => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    pointerStart = null;
    node.classList.remove("is-dragging");
    if (!moved) selectPiece(piece);
    saveBasketState();
  };
  node.addEventListener("pointerup", finish);
  node.addEventListener("pointercancel", finish);
  remove.addEventListener("click", (event) => {
    event.stopPropagation();
    removePiece(piece.id);
  });
  button.addEventListener("click", (event) => {
    if (event.target === remove) return;
    selectPiece(piece);
  });
}
function renderKeranjang() {
  if (!cartItems) return;
  updateCartTotals();
  if (!basketPieces.length) {
    cartItems.innerHTML = '<p class="basket-empty">Keranjang masih kosong. Tambahkan roti favoritmu.</p>';
    return;
  }
  // Pertahankan node dan posisi bebas yang sudah diatur pengguna.
  const empty = cartItems.querySelector(".basket-empty");
  empty?.remove();
}

document.querySelectorAll(".menu__card").forEach((kartu) => {
  kartu.querySelector(".add-to-cart")?.addEventListener("click", (event) => {
    const nama = kartu.dataset.name;
    const harga = Number(kartu.dataset.price);
    const image = kartu.querySelector("img")?.getAttribute("src") || "";
    let item = keranjang.find((produk) => produk.nama === nama);
    if (item) item.jumlah += 1;
    else {
      item = { nama, harga, jumlah: 1 };
      keranjang.push(item);
    }
    if (cartItems.querySelector(".basket-empty")) cartItems.innerHTML = "";
    createBasketPiece({ nama, harga, img: image });
    updateCartTotals();
    saveBasketState();
    const tombol = event.currentTarget;
    const teksAsli = tombol.textContent;
    tombol.textContent = "Ditambahkan ✓";
    window.setTimeout(() => { tombol.textContent = teksAsli; }, 900);
  });
});

// Pulihkan isi keranjang dan posisi setiap roti setelah halaman di-refresh.
const savedBasket = loadBasketState();
if (savedBasket) {
  savedBasket.products.forEach((item) => {
    if (item && typeof item.nama === "string") {
      keranjang.push({ nama: item.nama, harga: Number(item.harga) || 0, jumlah: Number(item.jumlah) || 0 });
    }
  });
  nextPieceId = Math.max(1, Number(savedBasket.nextPieceId) || 1);
  highestZ = Math.max(1, Number(savedBasket.highestZ) || 1);
  // Tunggu layout keranjang siap agar posisi proporsional dapat dipulihkan dengan benar.
  requestAnimationFrame(() => {
    savedBasket.pieces.forEach((piece) => {
      if (!piece || typeof piece.nama !== "string") return;
      createBasketPiece({
        nama: piece.nama,
        harga: Number(piece.harga) || 0,
        img: typeof piece.img === "string" ? piece.img : ""
      }, {
        id: Number(piece.id) || nextPieceId++,
        xRatio: Number.isFinite(piece.xRatio) ? piece.xRatio : 0.5,
        yRatio: Number.isFinite(piece.yRatio) ? piece.yRatio : 0.5,
        z: Number(piece.z) || 1
      });
      const created = basketPieces[basketPieces.length - 1];
      created.id = Number(piece.id) || created.id;
      created.node.dataset.pieceId = created.id;
      nextPieceId = Math.max(nextPieceId, created.id + 1);
    });
    renderKeranjang();
    saveBasketState();
  });
}

const deliveryAddressWrap = document.getElementById("delivery-address-wrap");
const deliveryAddress = document.getElementById("delivery-address");

document.querySelectorAll('input[name="delivery-method"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    const isDelivery = document.querySelector('input[name="delivery-method"]:checked')
      ?.value.startsWith("Delivery");
    if (deliveryAddressWrap) deliveryAddressWrap.hidden = !isDelivery;
    if (deliveryAddress) deliveryAddress.required = Boolean(isDelivery);
  });
});

document.getElementById("checkout-wa")?.addEventListener("click", () => {
  if (!keranjang.length) {
    alert("Keranjang masih kosong. Silakan pilih roti terlebih dahulu.");
    return;
  }

  if (!/^62\d{8,15}$/.test(NOMOR_WHATSAPP)) {
    alert("Isi NOMOR_WHATSAPP di file script.js dengan nomor WhatsApp toko yang benar.");
    return;
  }

  const nama = document.getElementById("customer-name")?.value.trim();
  const telepon = document.getElementById("customer-phone")?.value.trim();
  const metode = document.querySelector('input[name="delivery-method"]:checked')?.value
    || "Pickup (ambil di toko)";
  const alamat = deliveryAddress?.value.trim() || "";
  const pembayaran = document.getElementById("payment-method")?.value || "Belum dipilih";
  const isDelivery = metode.startsWith("Delivery");

  if (!nama || !telepon) {
    alert("Mohon isi nama pemesan dan nomor WhatsApp terlebih dahulu.");
    return;
  }
  if (isDelivery && !alamat) {
    alert("Mohon isi alamat pengantaran terlebih dahulu.");
    deliveryAddress?.focus();
    return;
  }

  const rincian = keranjang.map((item) =>
    `• ${item.nama} (${item.jumlah} x ${formatRupiah(item.harga)}) = ${formatRupiah(item.harga * item.jumlah)}`
  ).join("\n");
  const total = keranjang.reduce((sum, item) => sum + item.harga * item.jumlah, 0);
  const pesan =
    `Halo, saya ingin memesan roti dari Roti Kita.\n\n` +
    `DATA PEMESAN\nNama: ${nama}\nNomor WhatsApp: ${telepon}\n\n` +
    `RINCIAN PESANAN\n${rincian}\n\n` +
    `Total produk: ${formatRupiah(total)}\n` +
    `Metode pengambilan: ${metode}\n` +
    (isDelivery ? `Alamat pengantaran: ${alamat}\n` : "") +
    `Metode pembayaran: ${pembayaran}\n\n` +
    `Mohon konfirmasi ketersediaan, ongkos kirim (jika delivery), dan instruksi pembayaran. Terima kasih.`;

  window.open(
    `https://wa.me/${NOMOR_WHATSAPP}?text=${encodeURIComponent(pesan)}`,
    "_blank",
    "noopener,noreferrer"
  );
});

renderKeranjang();

if (typeof Swiper !== "undefined" && document.querySelector(".swiper")) {
  new Swiper(".swiper", {
    loop: true,
    navigation: { nextEl: ".swiper-next", prevEl: ".swiper-prev" }
  });
}


// =========================================
// ROTI KITA - ANIMASI JATUH ROTI
// =========================================

document.addEventListener("DOMContentLoaded", () => {
  const pastryStage = document.querySelector("#pastry-stage");

  if (!pastryStage) return;

  const pastryImages = pastryStage.querySelectorAll(".pastry-piece");

  // Tunggu seluruh gambar roti selesai dimuat
  const waitForImages = Promise.all(
    Array.from(pastryImages).map((img) => {
      if (img.complete) return Promise.resolve();

      return new Promise((resolve) => {
        img.addEventListener("load", resolve, { once: true });
        img.addEventListener("error", resolve, { once: true });
      });
    })
  );

  waitForImages.then(() => {
    // Jalankan animasi setelah gambar siap
    requestAnimationFrame(() => {
      pastryStage.classList.add("is-animating");
    });
  });
});
// Saat ukuran layar berubah, jaga posisi setiap roti tetap berada di dalam keranjang.
let previousBasketWidth = cartItems?.getBoundingClientRect().width || 0;
let previousBasketHeight = cartItems?.getBoundingClientRect().height || 0;
window.addEventListener("resize", () => {
  if (!cartItems) return;
  const area = cartItems.getBoundingClientRect();
  basketPieces.forEach((piece) => {
    const xRatio = previousBasketWidth ? piece.x / previousBasketWidth : 0.5;
    const yRatio = previousBasketHeight ? piece.y / previousBasketHeight : 0.5;
    setPiecePosition(piece, area.width * xRatio, area.height * yRatio);
  });
  previousBasketWidth = area.width;
  previousBasketHeight = area.height;
  saveBasketState();
});
