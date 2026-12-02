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
  ScrollReveal().reveal(".header__image .image img", scrollRevealOption);
  ScrollReveal().reveal(".header__top", { ...scrollRevealOption, delay: 250 });
  ScrollReveal().reveal(".header__content h1", { ...scrollRevealOption, delay: 350 });
  ScrollReveal().reveal(".header__content p", { ...scrollRevealOption, delay: 450 });
  ScrollReveal().reveal(".header__btns", { ...scrollRevealOption, delay: 550 });
  ScrollReveal().reveal(".header__card", { ...scrollRevealOption, delay: 650, interval: 150 });
  ScrollReveal().reveal(".header__image__footer", { ...scrollRevealOption, delay: 700 });
  ScrollReveal().reveal(".menu__card", { ...scrollRevealOption, interval: 120 });
  ScrollReveal().reveal(".service__card", { ...scrollRevealOption, interval: 180 });
  ScrollReveal().reveal(".banner__image img", { ...scrollRevealOption, origin: "right" });
  ScrollReveal().reveal(".banner__content .section__header", { ...scrollRevealOption, delay: 250 });
  ScrollReveal().reveal(".banner__content p", { ...scrollRevealOption, delay: 350 });
  ScrollReveal().reveal(".banner__btn", { ...scrollRevealOption, delay: 450 });
  ScrollReveal().reveal(".customer__image img", { ...scrollRevealOption, origin: "left" });
}

const keranjang = [];
const formatRupiah = (angka) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0
}).format(angka);

const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const cartCount = document.getElementById("cart-count");
const cartOverlay = document.getElementById("cart-overlay");
const openCartButton = document.getElementById("open-cart");
const closeCartButton = document.getElementById("close-cart");
const navOpenCart = document.getElementById("nav-open-cart");
const menuOpenCart = document.getElementById("menu-open-cart");

function bukaKeranjang() {
  if (!cartOverlay) return;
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
[navOpenCart, menuOpenCart].forEach((link) => {
  link?.addEventListener("click", (event) => {
    event.preventDefault();
    bukaKeranjang();
    navLinks?.classList.remove("open");
    if (menuBtnIcon) menuBtnIcon.className = "ri-menu-3-line";
    menuBtn?.setAttribute("aria-expanded", "false");
  });
});

closeCartButton?.addEventListener("click", tutupKeranjang);
cartOverlay?.addEventListener("click", (event) => {
  if (event.target === cartOverlay) tutupKeranjang();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") tutupKeranjang();
});

function renderKeranjang() {
  if (!cartItems || !cartTotal || !cartCount) return;
  cartCount.textContent = keranjang.reduce((sum, item) => sum + item.jumlah, 0);
  cartTotal.textContent = formatRupiah(
    keranjang.reduce((sum, item) => sum + item.harga * item.jumlah, 0)
  );

  if (!keranjang.length) {
    cartItems.innerHTML = '<p class="cart-empty">Keranjang masih kosong. Silakan pilih roti favoritmu.</p>';
    return;
  }

  cartItems.innerHTML = keranjang.map((item, index) => `
    <div class="cart-item">
      <div><strong>${item.nama}</strong><p>${formatRupiah(item.harga)} × ${item.jumlah}</p></div>
      <div class="cart-item-actions">
        <button type="button" data-action="kurang" data-index="${index}" aria-label="Kurangi ${item.nama}">−</button>
        <span>${item.jumlah}</span>
        <button type="button" data-action="tambah" data-index="${index}" aria-label="Tambah ${item.nama}">+</button>
        <button type="button" data-action="hapus" data-index="${index}" aria-label="Hapus ${item.nama}">×</button>
      </div>
    </div>`).join("");
}

document.querySelectorAll(".menu__card").forEach((kartu) => {
  kartu.querySelector(".add-to-cart")?.addEventListener("click", (event) => {
    const nama = kartu.dataset.name;
    const harga = Number(kartu.dataset.price);
    const item = keranjang.find((produk) => produk.nama === nama);
    if (item) item.jumlah += 1;
    else keranjang.push({ nama, harga, jumlah: 1 });
    renderKeranjang();

    const tombol = event.currentTarget;
    const teksAsli = tombol.textContent;
    tombol.textContent = "Ditambahkan ✓";
    window.setTimeout(() => { tombol.textContent = teksAsli; }, 900);
  });
});

cartItems?.addEventListener("click", (event) => {
  const tombol = event.target.closest("button[data-action]");
  if (!tombol) return;

  const index = Number(tombol.dataset.index);
  if (!keranjang[index]) return;

  const aksi = tombol.dataset.action;
  if (aksi === "tambah") keranjang[index].jumlah += 1;
  if (aksi === "kurang") keranjang[index].jumlah -= 1;
  if (aksi === "hapus" || keranjang[index].jumlah <= 0) keranjang.splice(index, 1);
  renderKeranjang();
});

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
