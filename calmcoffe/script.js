// Interaksi website Sanctum Coffee
document.addEventListener('DOMContentLoaded', () => {
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

  const navbarNav = $('.navbar-nav');
  const searchForm = $('.search-form');
  const searchBox = $('#search-box');
  const shoppingCart = $('.shopping-cart');
  const modal = $('#item-detail-modal');
  const modalImage = $('.modal-content img', modal);
  const modalTitle = $('.modal-content h3', modal);
  const modalDescription = $('.modal-content p', modal);
  const modalPrice = $('.modal-content .product-price', modal);
  let selectedProduct = null;
  let selectedPayment = 'qris';
  const cart = [];
  const sellerPhone = '08811712509';
  const sellerWhatsApp = `62${sellerPhone.slice(1)}`;

  const formatPrice = value => new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0
  }).format(value);

  function closePanels(except) {
    if (except !== 'nav') navbarNav?.classList.remove('active');
    if (except !== 'search') searchForm?.classList.remove('active');
    if (except !== 'cart') shoppingCart?.classList.remove('active');
  }

  $('#hamburger-menu')?.addEventListener('click', event => {
    event.preventDefault();
    const open = navbarNav.classList.toggle('active');
    if (open) closePanels('nav');
  });

  $('#search-button')?.addEventListener('click', event => {
    event.preventDefault();
    const open = searchForm.classList.toggle('active');
    if (open) {
      closePanels('search');
      searchBox?.focus();
    }
  });

  $('#shopping-cart-button')?.addEventListener('click', event => {
    event.preventDefault();
    const open = shoppingCart.classList.toggle('active');
    if (open) closePanels('cart');
  });

  document.addEventListener('click', event => {
    if (!event.target.closest('#hamburger-menu, .navbar-nav')) navbarNav?.classList.remove('active');
    if (!event.target.closest('#search-button, .search-form')) searchForm?.classList.remove('active');
    if (!event.target.closest('#shopping-cart-button, .shopping-cart')) shoppingCart?.classList.remove('active');
  });

  // Pencarian sederhana: menyaring kartu produk dan menu.
  searchBox?.addEventListener('input', () => {
    const term = searchBox.value.trim().toLowerCase();
    $$('.product-card').forEach(card => {
      card.hidden = !card.dataset.name.toLowerCase().includes(term);
    });
    $$('.menu-card').forEach(card => {
      card.hidden = term && !card.textContent.toLowerCase().includes(term);
    });
  });

  function getProduct(card) {
    return {
      name: card.dataset.name,
      price: Number(card.dataset.price),
      image: card.dataset.image,
      description: card.dataset.description
    };
  }

  function renderCart() {
    if (!cart.length) {
      shoppingCart.innerHTML = '<p class="cart-empty">Keranjang masih kosong.</p>';
      return;
    }
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    shoppingCart.innerHTML = cart.map((item, index) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div class="item-detail">
          <h3>${item.name}</h3>
          <div class="item-price">${formatPrice(item.price)} × ${item.quantity}</div>
        </div>
        <button type="button" class="remove-item" data-index="${index}" aria-label="Hapus ${item.name}">
          <i data-feather="trash-2"></i>
        </button>
      </div>`).join('') +
      `<div class="cart-total">Total: ${formatPrice(total)}</div>
      <div class="payment-section">
        <h3>Metode Pembayaran</h3>
        <label class="payment-option">
          <input type="radio" name="payment-method" value="qris" ${selectedPayment === 'qris' ? 'checked' : ''}>
          <span>
            <strong>QRIS</strong>
            <small>Scan QRIS penjual untuk membayar</small>
          </span>
        </label>
        ${selectedPayment === 'qris' ? `
          <div class="qris-placeholder">
            <strong>Scan QRIS penjual untuk membayar ${formatPrice(total)}</strong>
            <img src="images/qris-payment.jpeg" alt="Kode QRIS pembayaran CMA Store">
          </div>` : ''}
        <label class="payment-option">
          <input type="radio" name="payment-method" value="transfer" ${selectedPayment === 'transfer' ? 'checked' : ''}>
          <span>
            <strong>Transfer Bank</strong>
            <small>BCA, BRI, Mandiri, atau BNI</small>
          </span>
        </label>
        <label class="payment-option">
          <input type="radio" name="payment-method" value="cod" ${selectedPayment === 'cod' ? 'checked' : ''}>
          <span>
            <strong>Bayar di Tempat</strong>
            <small>Bayar tunai saat pesanan tiba</small>
          </span>
        </label>
        <p class="seller-phone">WhatsApp penjual: <a href="https://wa.me/${sellerWhatsApp}" target="_blank" rel="noopener noreferrer">${sellerPhone}</a></p>
        <button type="button" class="checkout-button">Pesan via WhatsApp</button>
        <p class="checkout-message" aria-live="polite">WhatsApp akan terbuka dengan rincian pesanan. Tekan Kirim di WhatsApp untuk mengirimnya.</p>
      </div>`;
    if (window.feather) window.feather.replace();
  }

  function addToCart(product) {
    const existing = cart.find(item => item.name === product.name);
    if (existing) existing.quantity += 1;
    else cart.push({ ...product, quantity: 1 });
    renderCart();
    shoppingCart.classList.add('active');
    closePanels('cart');
  }

  $$('.product-card').forEach(card => {
    const product = getProduct(card);
    $('.add-to-cart', card)?.addEventListener('click', () => addToCart(product));
    $('.item-detail-button', card)?.addEventListener('click', () => {
      selectedProduct = product;
      modalImage.src = product.image;
      modalImage.alt = product.name;
      modalTitle.textContent = product.name;
      modalDescription.textContent = product.description;
      modalPrice.textContent = formatPrice(product.price);
      modal.style.display = 'flex';
      modal.setAttribute('aria-hidden', 'false');
    });
  });

  $('.modal-add-to-cart')?.addEventListener('click', () => {
    if (selectedProduct) addToCart(selectedProduct);
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
  });

  $('.modal .close-icon')?.addEventListener('click', () => {
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
  });

  shoppingCart?.addEventListener('click', event => {
    const removeButton = event.target.closest('.remove-item');
    if (removeButton) {
      cart.splice(Number(removeButton.dataset.index), 1);
      renderCart();
      return;
    }

    const checkoutButton = event.target.closest('.checkout-button');
    if (!checkoutButton) return;

    const paymentNames = {
      qris: 'QRIS',
      transfer: 'Transfer Bank',
      cod: 'Bayar di Tempat'
    };
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const orderItems = cart.map(item =>
      `- ${item.name} x${item.quantity}: ${formatPrice(item.price * item.quantity)}`
    ).join('\n');
    const message = [
      'Halo, saya ingin memesan:',
      orderItems,
      `Total: ${formatPrice(total)}`,
      `Metode pembayaran: ${paymentNames[selectedPayment]}`
    ].join('\n');
    const whatsappUrl = `https://wa.me/${sellerWhatsApp}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  });

  shoppingCart?.addEventListener('change', event => {
    if (event.target.matches('input[name="payment-method"]')) {
      selectedPayment = event.target.value;
      renderCart();
    }
  });

  modal?.addEventListener('click', event => {
    if (event.target === modal) {
      modal.style.display = 'none';
      modal.setAttribute('aria-hidden', 'true');
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closePanels();
      if (modal) {
        modal.style.display = 'none';
        modal.setAttribute('aria-hidden', 'true');
      }
    }
  });

  // Ganti ikon placeholder setelah seluruh elemen tersedia.
  if (window.feather) window.feather.replace();
});