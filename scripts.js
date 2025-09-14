/*
 * scripts.js
 *
 * This JavaScript file brings the Saanzh.in mockup to life
 * with simple interactions. It uses vanilla JS to keep
 * dependencies minimal and comments throughout to explain the
 * functionality. If you add additional components, consider
 * following the modular pattern used here for clarity.
 */

(function () {
  'use strict';

  /**
   * Helper: Run a callback once the DOM is fully loaded.
   * Many functions rely on elements existing in the document.
   */
  document.addEventListener('DOMContentLoaded', function () {
    initMobileNav();
    initSearchSuggestions();
    initCarousel();
    initQuickViews();
    initProductGallery();
    initSizeChart();
    initAddToCart();
    initFilterModal();
    initCheckoutValidation();
    initTabs();
  });

  /**
   * Toggle the mobile navigation menu. On small screens the main
   * navigation is hidden; clicking the hamburger icon reveals it.
   */
  function initMobileNav() {
    const navToggle = document.querySelector('.nav-toggle');
    const nav = document.querySelector('.header__nav');
    if (!navToggle || !nav) return;
    navToggle.addEventListener('click', function () {
      nav.classList.toggle('nav--open');
      navToggle.classList.toggle('nav-toggle--active');
    });
  }

  /**
   * Provide basic search suggestions. Suggestions are static
   * examples; in a real application, this would query your
   * product database. Typing in the search input will filter
   * the suggestions list and clicking a suggestion populates
   * the input.
   */
  function initSearchSuggestions() {
    const input = document.querySelector('.header__search input');
    const suggestions = document.querySelector('.search-suggestions');
    const terms = ['Kurta sets', 'Men shirts', 'Women sarees', 'Kids wear', 'Accessories'];
    if (!input || !suggestions) return;
    input.addEventListener('input', function (e) {
      const value = e.target.value.toLowerCase();
      suggestions.innerHTML = '';
      if (value.trim() === '') {
        suggestions.classList.remove('visible');
        return;
      }
      const matches = terms.filter(function (term) {
        return term.toLowerCase().includes(value);
      });
      matches.forEach(function (term) {
        const li = document.createElement('li');
        li.textContent = term;
        li.addEventListener('click', function () {
          input.value = term;
          suggestions.classList.remove('visible');
        });
        suggestions.appendChild(li);
      });
      if (matches.length > 0) {
        suggestions.classList.add('visible');
      } else {
        suggestions.classList.remove('visible');
      }
    });
    // Hide suggestions when clicking outside
    document.addEventListener('click', function (e) {
      if (!suggestions.contains(e.target) && !input.contains(e.target)) {
        suggestions.classList.remove('visible');
      }
    });
  }

  /**
   * Initialize the carousel in the homepage. Uses CSS transform
   * to slide between images. Autoplays every 4 seconds and
   * pauses on hover. Next/prev buttons allow manual navigation.
   */
  function initCarousel() {
    const carousel = document.querySelector('.carousel');
    if (!carousel) return;
    const slidesContainer = carousel.querySelector('.carousel__slides');
    const slides = carousel.querySelectorAll('.carousel__slide');
    const prevBtn = carousel.querySelector('.carousel__prev');
    const nextBtn = carousel.querySelector('.carousel__next');
    let index = 0;
    let intervalId;

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      const offset = -index * 100;
      slidesContainer.style.transform = 'translateX(' + offset + '%)';
    }
    function next() { goTo(index + 1); }
    function prev() { goTo(index - 1); }
    function play() { intervalId = setInterval(next, 4000); }
    function pause() { clearInterval(intervalId); }
    // Initial play
    play();
    // Buttons
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        next();
        pause();
        play();
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        prev();
        pause();
        play();
      });
    }
    // Pause on hover
    carousel.addEventListener('mouseenter', pause);
    carousel.addEventListener('mouseleave', play);
  }

  /**
   * Show quick view modals for product cards. The modal displays
   * a larger image and basic details. In production, you'd fetch
   * full product data. Here we pull name, price and image from
   * the card's existing markup. The modal cleans up after close.
   */
  function initQuickViews() {
    const buttons = document.querySelectorAll('.product-card__quick-view');
    if (!buttons.length) return;
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        const card = btn.closest('.product-card');
        const img = card.querySelector('.product-card__img--primary').getAttribute('src');
        const name = card.querySelector('.product-card__info h3').textContent;
        const price = card.querySelector('.product-card__info .price').textContent;
        showQuickView({ img: img, name: name, price: price });
      });
    });
    function showQuickView(data) {
      const overlay = document.createElement('div');
      overlay.className = 'modal-overlay';
      overlay.innerHTML = `
        <div class="quick-view-modal">
          <button class="modal-close" aria-label="Close quick view">&times;</button>
          <div class="modal-body">
            <img src="${data.img}" alt="${data.name}">
            <h3>${data.name}</h3>
            <p class="price">${data.price}</p>
            <p class="description">Experience the elegance of modern Indian design. This is a sample description.</p>
            <button class="btn btn--primary add-to-cart-btn">Add to Cart</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
      document.body.style.overflow = 'hidden';
      // Close modal
      overlay.querySelector('.modal-close').addEventListener('click', function () {
        overlay.remove();
        document.body.style.overflow = '';
      });
      // Click outside to close
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) {
          overlay.remove();
          document.body.style.overflow = '';
        }
      });
      // Allow add to cart inside modal
      const addBtn = overlay.querySelector('.add-to-cart-btn');
      if (addBtn) {
        addBtn.addEventListener('click', function (event) {
          event.preventDefault();
          // Reuse cart animation
          const fakeButton = document.createElement('button');
          fakeButton.className = 'product-card__add-cart';
          // Provide context using underlying product card image
          const dummyCard = document.querySelector('.product-card');
          if (dummyCard) {
            const imgEl = dummyCard.querySelector('.product-card__img--primary');
            animateAddToCart(imgEl);
          }
        });
      }
    }
  }

  /**
   * Initialize product gallery on the product detail page. Clicking
   * thumbnails swaps the main image. Active thumbnail is styled.
   */
  function initProductGallery() {
    const mainImage = document.querySelector('.product-gallery__main img');
    const thumbs = document.querySelectorAll('.product-gallery__thumbs img');
    if (!mainImage || !thumbs.length) return;
    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        thumbs.forEach(function (t) { t.classList.remove('active'); });
        thumb.classList.add('active');
        mainImage.src = thumb.src;
        mainImage.alt = thumb.alt;
      });
    });
  }

  /**
   * Display a size chart modal when the link is clicked. The modal
   * overlays the page and can be closed via the close button or
   * clicking outside. In production, replace the placeholder
   * content with an actual size chart image or table.
   */
  function initSizeChart() {
    const trigger = document.querySelector('.size-chart-trigger');
    const modal = document.querySelector('.size-chart-modal');
    if (!trigger || !modal) return;
    const closeBtn = modal.querySelector('.modal-close');
    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
    closeBtn.addEventListener('click', function () {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    });
    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        modal.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  /**
   * Animate a product image flying to the cart. Updates the cart
   * badge upon completion. This function listens for clicks on
   * any element with class .product-card__add-cart or
   * .add-to-cart-btn. It clones the image element and animates
   * it towards the cart icon (identified by .icon-cart). After
   * completing the animation the clone is removed and the count
   * increments.
   */
  function initAddToCart() {
    const cartBadge = document.querySelector('.badge');
    const cartIcon = document.querySelector('.icon-cart');
    if (!cartBadge || !cartIcon) return;
    let count = parseInt(cartBadge.textContent) || 0;
    document.body.addEventListener('click', function (e) {
      const button = e.target.closest('.product-card__add-cart, .add-to-cart-btn');
      if (!button) return;
      e.preventDefault();
      // Find relevant image
      let imgEl;
      const card = button.closest('.product-card');
      if (card) {
        imgEl = card.querySelector('.product-card__img--primary');
      }
      // If on product page, use main gallery image
      if (!imgEl) {
        imgEl = document.querySelector('.product-gallery__main img');
      }
      if (!imgEl) return;
      animateAddToCart(imgEl);
    });
    /**
     * Handle the animation of a cloned image flying to the cart.
     * @param {HTMLElement} imgEl The image element to clone.
     */
    window.animateAddToCart = function (imgEl) {
      const rect = imgEl.getBoundingClientRect();
      const clone = imgEl.cloneNode(true);
      clone.style.position = 'fixed';
      clone.style.top = rect.top + 'px';
      clone.style.left = rect.left + 'px';
      clone.style.width = rect.width + 'px';
      clone.style.height = rect.height + 'px';
      clone.style.objectFit = 'cover';
      clone.style.zIndex = '10000';
      clone.style.transition = 'all 0.8s ease-in-out';
      document.body.appendChild(clone);
      const destRect = cartIcon.getBoundingClientRect();
      // Trigger reflow
      void clone.offsetWidth;
      setTimeout(function () {
        clone.style.top = destRect.top + 'px';
        clone.style.left = destRect.left + 'px';
        clone.style.width = '20px';
        clone.style.height = '20px';
        clone.style.opacity = '0.5';
      }, 10);
      clone.addEventListener('transitionend', function () {
        clone.remove();
        count += 1;
        cartBadge.textContent = count;
      }, { once: true });
    };
  }

  /**
   * Show/hide the filter sidebar on mobile screens. The filter
   * toggle button reveals the filters when tapped. Tapping
   * outside closes them. On larger screens the sidebar remains
   * visible.
   */
  function initFilterModal() {
    const toggle = document.querySelector('.filter-toggle');
    const filters = document.querySelector('.filters');
    if (!toggle || !filters) return;
    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      filters.classList.toggle('open');
    });
    document.addEventListener('click', function (e) {
      if (filters.classList.contains('open') && !filters.contains(e.target) && !toggle.contains(e.target)) {
        filters.classList.remove('open');
      }
    });
  }

  /**
   * Basic form validation for checkout. Fields marked with
   * data-required will be checked for non‑empty values. Invalid
   * inputs receive the .invalid class and error text. On
   * success, a simple alert notifies the user (no actual
   * submission occurs).
   */
  function initCheckoutValidation() {
    const form = document.querySelector('#checkout-form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      let valid = true;
      const requiredGroups = form.querySelectorAll('[data-required]');
      requiredGroups.forEach(function (group) {
        const input = group.querySelector('input, select, textarea');
        const error = group.querySelector('.error-message');
        if (input && input.value.trim() === '') {
          input.classList.add('invalid');
          if (error) error.textContent = 'This field is required';
          valid = false;
        } else {
          input.classList.remove('invalid');
          if (error) error.textContent = '';
        }
      });
      if (valid) {
        alert('Thank you! Your details are validated. Implement payment integration here.');
        // Optionally, you could clear the form or proceed to the next step
      }
    });
  }

  /**
   * Initialize tabbed content (e.g. on product page). Tabs are
   * identified via [data-tab] attribute. Clicking a tab button
   * toggles the active tab content.
   */
  function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-buttons button');
    const tabPanels = document.querySelectorAll('.tab-content');
    if (!tabButtons.length) return;
    tabButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = btn.getAttribute('data-tab');
        tabButtons.forEach(function (b) { b.classList.remove('active'); });
        tabPanels.forEach(function (panel) {
          if (panel.id === target) {
            panel.classList.add('active');
          } else {
            panel.classList.remove('active');
          }
        });
        btn.classList.add('active');
      });
    });
  }
})();