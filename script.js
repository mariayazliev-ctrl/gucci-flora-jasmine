(() => {
  'use strict';

  const VOLUMES = {
    '30ml': {
      id: '30ml',
      label: '30 мл',
      formattedPrice: '1 790 грн',
      numericDisplay: '1 790',
    },
    '50ml': {
      id: '50ml',
      label: '50 мл',
      formattedPrice: '2 370 грн',
      numericDisplay: '2 370',
    },
    '100ml': {
      id: '100ml',
      label: '100 мл',
      formattedPrice: '3 290 грн',
      numericDisplay: '3 290',
    },
  };

  const STEP_ORDER = ['products', 'delivery', 'payment'];

  const state = {
    selectedVolumeId: '50ml',
    cartCount: 0,
    isCartOpen: false,
    checkoutStep: 'products',
    showAllReviews: false,
  };

  // DOM references
  const burgerBtn = document.getElementById('burger-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.topbar__mobile-link');

  const openCartBtn = document.getElementById('open-cart-btn');
  const cartBadge = document.getElementById('cart-badge');
  const orderCtaBtn = document.getElementById('order-cta-btn');
  const historyPriceEl = document.getElementById('history-price-value');

  const volumeButtons = document.querySelectorAll('[data-volume-id]');
  const likeButtons = document.querySelectorAll('.review-row__like-btn');
  const toggleReviewsBtn = document.getElementById('toggle-reviews-btn');
  const extraReviewNodes = document.querySelectorAll('[data-extra-review]');

  const cartBackdrop = document.getElementById('cart-backdrop');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const cartTitleEl = document.getElementById('cart-drawer-title');
  const cartStepButtons = document.querySelectorAll('[data-cart-step-btn]');
  const cartPanels = document.querySelectorAll('[data-cart-panel]');
  const cartFooterEl = document.getElementById('cart-footer');
  const cartTotalEl = document.getElementById('cart-total-value');
  const cartContinueBtn = document.getElementById('cart-continue-btn');
  const quickPayBtn = document.getElementById('quick-pay-btn');
  const returnToSiteBtn = document.getElementById('return-to-site-btn');

  // Form inputs & errors
  const fields = {
    email: document.getElementById('checkout-email'),
    name: document.getElementById('checkout-name'),
    phone: document.getElementById('checkout-phone'),
    post: document.getElementById('checkout-post'),
    card: document.getElementById('checkout-card'),
    expiry: document.getElementById('checkout-expiry'),
    cvc: document.getElementById('checkout-cvc'),
  };

  const errorEls = {
    email: document.getElementById('error-email'),
    name: document.getElementById('error-name'),
    phone: document.getElementById('error-phone'),
    post: document.getElementById('error-post'),
    card: document.getElementById('error-card'),
    expiry: document.getElementById('error-expiry'),
    cvc: document.getElementById('error-cvc'),
  };

  function setMobileMenuOpen(isOpen) {
    burgerBtn.classList.toggle('is-open', isOpen);
    burgerBtn.setAttribute('aria-expanded', String(isOpen));
    burgerBtn.setAttribute('aria-label', isOpen ? 'Закрити меню' : 'Відкрити меню');
    mobileMenu.hidden = !isOpen;
  }

  function updateVolumeUI() {
    const active = VOLUMES[state.selectedVolumeId] || VOLUMES['50ml'];
    historyPriceEl.textContent = active.formattedPrice;
    cartTotalEl.innerHTML = `<strong>${active.numericDisplay}</strong> грн`;

    volumeButtons.forEach((btn) => {
      const isSelected = btn.getAttribute('data-volume-id') === active.id;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });
  }

  function updateCartBadge() {
    if (state.cartCount > 0) {
      cartBadge.textContent = String(state.cartCount);
      cartBadge.hidden = false;
      openCartBtn.setAttribute('aria-label', `Відкрити кошик (${state.cartCount})`);
    } else {
      cartBadge.hidden = true;
      openCartBtn.setAttribute('aria-label', 'Відкрити кошик');
    }
  }

  function clearErrors() {
    Object.keys(fields).forEach((key) => {
      if (fields[key]) fields[key].classList.remove('has-error');
      if (errorEls[key]) errorEls[key].textContent = '';
    });
  }

  function setFieldError(key, message) {
    if (fields[key]) fields[key].classList.add('has-error');
    if (errorEls[key]) errorEls[key].textContent = message;
  }

  function renderCheckoutStep() {
    const step = state.checkoutStep;
    const activeDotStep = step === 'success' ? 'products' : step;
    const currentStepIdx = STEP_ORDER.indexOf(step);

    cartTitleEl.textContent = step === 'success' ? 'Успішно!' : 'Кошик';
    cartFooterEl.hidden = step === 'success';

    cartPanels.forEach((panel) => {
      panel.hidden = panel.getAttribute('data-cart-panel') !== step;
    });

    cartStepButtons.forEach((btn) => {
      const target = btn.getAttribute('data-cart-step-btn');
      const isActive = target === activeDotStep;
      const targetIdx = STEP_ORDER.indexOf(target);
      const isClickable = step !== 'success' && targetIdx <= currentStepIdx;

      btn.classList.toggle('is-active', isActive);
      btn.disabled = !isClickable;

      const dotImg = btn.querySelector('img');
      if (dotImg) {
        dotImg.src = isActive
          ? './assets/step-dot-active.svg'
          : './assets/step-dot-inactive.svg';
      }
    });
  }

  function openCart() {
    setMobileMenuOpen(false);
    state.isCartOpen = true;
    cartBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    renderCheckoutStep();
  }

  function closeCart() {
    state.isCartOpen = false;
    cartBackdrop.hidden = true;
    document.body.style.overflow = '';
    clearErrors();
    if (state.checkoutStep === 'success') {
      state.checkoutStep = 'products';
      renderCheckoutStep();
    }
  }

  function validateDelivery() {
    clearErrors();
    let valid = true;

    const emailVal = fields.email.value.trim();
    const nameVal = fields.name.value.trim();
    const phoneDigits = fields.phone.value.replace(/\D/g, '');
    const postVal = fields.post.value.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      setFieldError('email', 'Введіть коректний email');
      valid = false;
    }
    if (nameVal.length < 3) {
      setFieldError('name', 'Вкажіть ПІБ отримувача');
      valid = false;
    }
    if (phoneDigits.length < 10) {
      setFieldError('phone', 'Вкажіть коректний номер телефону');
      valid = false;
    }
    if (postVal.length < 4) {
      setFieldError('post', 'Вкажіть місто та відділення Нової Пошти');
      valid = false;
    }

    return valid;
  }

  function validatePayment() {
    clearErrors();
    let valid = true;

    const cardDigits = fields.card.value.replace(/\D/g, '');
    const expiryVal = fields.expiry.value.trim();
    const cvcDigits = fields.cvc.value.replace(/\D/g, '');

    if (cardDigits.length < 16) {
      setFieldError('card', 'Введіть 16 цифр картки');
      valid = false;
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiryVal)) {
      setFieldError('expiry', 'Формат ММ/РР');
      valid = false;
    }
    if (cvcDigits.length < 3) {
      setFieldError('cvc', '3 цифри');
      valid = false;
    }

    return valid;
  }

  function completeOrder() {
    clearErrors();
    state.checkoutStep = 'success';
    state.cartCount = 0;
    updateCartBadge();
    renderCheckoutStep();
  }

  // Mobile navigation toggle
  burgerBtn.addEventListener('click', () => {
    const isOpen = !burgerBtn.classList.contains('is-open');
    setMobileMenuOpen(isOpen);
  });

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => {
      setMobileMenuOpen(false);
    });
  });

  // Volume selection (synchronized between History card and Cart Drawer)
  volumeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-volume-id');
      if (VOLUMES[id]) {
        state.selectedVolumeId = id;
        updateVolumeUI();
      }
    });
  });

  // Open / close cart triggers
  orderCtaBtn.addEventListener('click', () => {
    state.cartCount = 1;
    updateCartBadge();
    openCart();
  });

  openCartBtn.addEventListener('click', openCart);
  closeCartBtn.addEventListener('click', closeCart);

  cartBackdrop.addEventListener('click', (event) => {
    if (event.target === cartBackdrop) {
      closeCart();
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.isCartOpen) {
      closeCart();
    }
  });

  // Checkout step navigation & progression
  cartStepButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.checkoutStep === 'success') return;
      const target = btn.getAttribute('data-cart-step-btn');
      if (STEP_ORDER.indexOf(target) <= STEP_ORDER.indexOf(state.checkoutStep)) {
        clearErrors();
        state.checkoutStep = target;
        renderCheckoutStep();
      }
    });
  });

  cartContinueBtn.addEventListener('click', () => {
    if (state.checkoutStep === 'products') {
      clearErrors();
      state.checkoutStep = 'delivery';
      renderCheckoutStep();
      return;
    }

    if (state.checkoutStep === 'delivery') {
      if (validateDelivery()) {
        state.checkoutStep = 'payment';
        renderCheckoutStep();
      }
      return;
    }

    if (state.checkoutStep === 'payment') {
      if (validatePayment()) {
        completeOrder();
      }
    }
  });

  quickPayBtn.addEventListener('click', completeOrder);

  returnToSiteBtn.addEventListener('click', () => {
    state.checkoutStep = 'products';
    closeCart();
  });

  // Input formatting & live error clearing
  fields.card.addEventListener('input', (event) => {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 16);
    event.target.value = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    fields.card.classList.remove('has-error');
    errorEls.card.textContent = '';
  });

  fields.expiry.addEventListener('input', (event) => {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 4);
    event.target.value =
      digits.length <= 2 ? digits : `${digits.slice(0, 2)}/${digits.slice(2)}`;
    fields.expiry.classList.remove('has-error');
    errorEls.expiry.textContent = '';
  });

  fields.cvc.addEventListener('input', (event) => {
    event.target.value = event.target.value.replace(/\D/g, '').slice(0, 3);
    fields.cvc.classList.remove('has-error');
    errorEls.cvc.textContent = '';
  });

  ['email', 'name', 'phone', 'post'].forEach((key) => {
    fields[key].addEventListener('input', () => {
      fields[key].classList.remove('has-error');
      errorEls[key].textContent = '';
    });
  });

  // Reviews helpful buttons & expand/collapse toggle
  likeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const baseCount = Number(btn.getAttribute('data-base-count')) || 0;
      const isLiked = btn.classList.toggle('is-liked');
      btn.setAttribute('aria-pressed', String(isLiked));
      const countSpan = btn.querySelector('[data-like-count]');
      if (countSpan) {
        countSpan.textContent = `(${baseCount + (isLiked ? 1 : 0)})`;
      }
    });
  });

  toggleReviewsBtn.addEventListener('click', () => {
    state.showAllReviews = !state.showAllReviews;
    extraReviewNodes.forEach((node) => {
      node.hidden = !state.showAllReviews;
    });
    toggleReviewsBtn.textContent = state.showAllReviews
      ? 'Згорнути відгуки'
      : 'Переглянути більше';
  });

  // Initialize UI
  updateVolumeUI();
  updateCartBadge();
  renderCheckoutStep();
})();
