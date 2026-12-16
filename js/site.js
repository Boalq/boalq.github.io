/* ==========================================================================
   BOALQ // Minimal Utilities
   ========================================================================== */

(() => {
  'use strict';

  // 1. Mobile navigation toggle
  const navToggle = document.querySelector('[data-nav-toggle]');
  const navMenu = document.querySelector('[data-nav-menu]');

  if (navToggle && navMenu) {
    const closeMenu = () => {
      navMenu.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const nextOpen = !navMenu.classList.contains('is-open');
      navMenu.classList.toggle('is-open', nextOpen);
      navToggle.setAttribute('aria-expanded', String(nextOpen));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
        closeMenu();
        navToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        navMenu.classList.contains('is-open') &&
        !navMenu.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  // 2. Project filter (/projects/)
  const filterButtons = document.querySelectorAll('[data-filter]');
  const projectCards = document.querySelectorAll('[data-project-card]');

  if (filterButtons.length > 0 && projectCards.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.getAttribute('data-filter') || 'all';

        filterButtons.forEach((other) => {
          const active = other === btn;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', String(active));
        });

        projectCards.forEach((card) => {
          const tags = (card.getAttribute('data-tags') || '').split(/\s+/);
          card.hidden = selected !== 'all' && !tags.includes(selected);
        });
      });
    });
  }

  // 3. Copy email button (/contact/)
  const copyBtn = document.querySelector('[data-copy-email]');
  if (copyBtn) {
    const email = copyBtn.getAttribute('data-copy-email') || 'halitboranelbi@gmail.com';
    const defaultLabel = copyBtn.textContent;
    let timerId = null;

    copyBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const tmp = document.createElement('textarea');
          tmp.value = email;
          tmp.setAttribute('readonly', '');
          tmp.style.position = 'absolute';
          tmp.style.left = '-9999px';
          document.body.appendChild(tmp);
          tmp.select();
          document.execCommand('copy');
          document.body.removeChild(tmp);
        }
        copyBtn.textContent = 'copied ✓';
        if (timerId) window.clearTimeout(timerId);
        timerId = window.setTimeout(() => {
          copyBtn.textContent = defaultLabel;
        }, 2000);
      } catch {
        copyBtn.textContent = email;
      }
    });
  }
})();
