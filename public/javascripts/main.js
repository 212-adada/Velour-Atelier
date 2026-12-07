/*
 * COMP229 Project - Part 1
 * File: public/javascripts/main.js
 * Purpose: progressive enhancement only. Navigation, notices, password
 * visibility, destructive action confirmation and the studio image preview
 * all work without this file except for the convenience features.
 */
(function () {
  'use strict';

  const header = document.querySelector('[data-header]');

  if (header) {
    const setHeaderState = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    setHeaderState();
    window.addEventListener('scroll', setHeaderState, { passive: true });
  }

  const menuToggle = document.querySelector('[data-menu-toggle]');
  const nav = document.querySelector('#primary-nav');

  if (menuToggle && nav) {
    const closeMenu = () => {
      nav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    };

    menuToggle.addEventListener('click', () => {
      const open = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
    });

    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
    document.addEventListener('click', (event) => {
      if (!nav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
    });
  }

  document.querySelectorAll('[data-notice-close]').forEach((button) => {
    button.addEventListener('click', () => {
      const notice = button.closest('[data-notice]');
      if (notice) notice.remove();
    });
  });

  document.querySelectorAll('[data-toggle-password]').forEach((button) => {
    button.addEventListener('click', () => {
      const input = document.getElementById(button.dataset.target);
      if (!input) return;
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      button.textContent = showing ? 'Show' : 'Hide';
      button.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    });
  });

  document.querySelectorAll('form[data-confirm]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      if (!window.confirm(form.dataset.confirm)) event.preventDefault();
    });
  });

  document.querySelectorAll('[data-auto-submit]').forEach((control) => {
    control.addEventListener('change', () => control.form.submit());
  });

  const imageInput = document.querySelector('[data-image-input]');
  const imagePreviews = document.querySelectorAll('[data-image-preview]');

  if (imageInput && imagePreviews.length) {
    const fallback = '/images/products/aurelia-silk-slip-dress.jpg';
    const updateImage = () => {
      const path = imageInput.value.trim() || fallback;
      imagePreviews.forEach((preview) => {
        preview.src = path;
      });
    };
    imageInput.addEventListener('input', updateImage);
    imageInput.addEventListener('change', updateImage);
    imagePreviews.forEach((preview) => {
      preview.addEventListener('error', () => {
        if (preview.getAttribute('src') !== fallback) preview.setAttribute('src', fallback);
      });
    });
  }

  const nameInput = document.querySelector('[data-preview-name-input]');
  const namePreview = document.querySelector('[data-preview-name]');
  const priceInput = document.querySelector('[data-preview-price-input]');
  const pricePreview = document.querySelector('[data-preview-price]');
  const categorySelect = document.querySelector('[data-preview-category]');
  const categoryPreview = document.querySelector('[data-preview-category-label]');

  const updateName = () => {
    if (namePreview) namePreview.textContent = nameInput.value.trim() || 'New piece';
  };

  const updatePrice = () => {
    if (!pricePreview) return;
    const value = Number(priceInput.value);
    pricePreview.textContent = Number.isFinite(value) && value > 0
      ? '$' + (Number.isInteger(value) ? value : value.toFixed(2))
      : '$—';
  };

  const updateCategory = () => {
    if (!categoryPreview || !categorySelect) return;
    const selected = categorySelect.options[categorySelect.selectedIndex];
    categoryPreview.textContent = selected && selected.value ? selected.textContent : 'Department';
  };

  if (nameInput && namePreview) {
    nameInput.addEventListener('input', updateName);
    updateName();
  }
  if (priceInput && pricePreview) {
    priceInput.addEventListener('input', updatePrice);
    updatePrice();
  }
  if (categorySelect) {
    categorySelect.addEventListener('change', updateCategory);
    updateCategory();
  }
}());
