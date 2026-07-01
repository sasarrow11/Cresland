/* ===========================
   CRESCENT - MAIN JAVASCRIPT
   =========================== */

/* === PAGE LOADER (every page, on load) === */
(function () {
  const loader = document.getElementById('pageLoader');
  if (!loader) return;

  document.body.classList.add('loader-active');
  const MIN_MS = 1000; // minimum time the loader is visible

  let hidden = false;
  function hideLoader() {
    if (hidden) return;
    hidden = true;
    loader.classList.add('loader-hidden');
    document.body.classList.remove('loader-active');
    setTimeout(() => { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 700);
  }

  const start = Date.now();
  window.addEventListener('load', () => {
    const elapsed = Date.now() - start;
    setTimeout(hideLoader, Math.max(0, MIN_MS - elapsed));
  });
  // Fallback in case 'load' is delayed by slow external resources
  setTimeout(hideLoader, 4000);
})();

document.addEventListener('DOMContentLoaded', () => {

  /* === NAVBAR SCROLL === */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    });
  }

  /* === MOBILE NAV === */
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('.nav-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('active');
      menu.classList.toggle('open');
      document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
    });
    menu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        toggle.classList.remove('active');
        menu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* === ACTIVE NAV LINK === */
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-menu a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* === SCROLL ANIMATIONS (Intersection Observer) === */
  const animEls = document.querySelectorAll('[data-aos]');
  if (animEls.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('aos-animate');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    animEls.forEach(el => observer.observe(el));
  }

  /* === COUNTER ANIMATION === */
  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1800;
    const start = performance.now();
    const update = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target + suffix;
    };
    requestAnimationFrame(update);
  }

  const counters = document.querySelectorAll('.stat-number');
  if (counters.length) {
    const counterObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => counterObs.observe(c));
  }

  /* === FAQ ACCORDION === */
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const answer = item.querySelector('.faq-answer');
      const isOpen = item.classList.contains('open');

      // Close all
      document.querySelectorAll('.faq-item.open').forEach(openItem => {
        openItem.classList.remove('open');
        openItem.querySelector('.faq-answer').style.maxHeight = null;
      });

      // Open clicked
      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  /* === NEWSLETTER FORM === */
  const newsletterForm = document.querySelector('.newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input');
      const btn = newsletterForm.querySelector('button');
      const originalText = btn.textContent;
      btn.textContent = '✓ Subscribed!';
      btn.style.background = '#4a9c5a';
      input.value = '';
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
      }, 3000);
    });
  }

  /* === SUCCESS MODAL (shared) === */
  function showSuccessModal() {
    let overlay = document.querySelector('.success-modal-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'success-modal-overlay';
      overlay.innerHTML = `
        <div class="success-modal-card">
          <div class="success-modal-tick">
            <svg viewBox="0 0 24 24"><polyline points="4 13 9 18 20 6"></polyline></svg>
          </div>
          <h3>Thank You for Booking</h3>
          <p>We will get back to you soon.</p>
          <button type="button" class="success-modal-close">Close</button>
        </div>`;
      document.body.appendChild(overlay);
      overlay.querySelector('.success-modal-close').addEventListener('click', hideSuccessModal);
      overlay.addEventListener('click', (e) => { if (e.target === overlay) hideSuccessModal(); });
    }
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  function hideSuccessModal() {
    const overlay = document.querySelector('.success-modal-overlay');
    if (overlay) {
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  /* === CONTACT FORM(S) === */
  document.querySelectorAll('.contact-form').forEach((contactForm) => {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.disabled = true;
      btn.style.opacity = '0.7';
      showSuccessModal();
      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
        btn.style.opacity = '';
        contactForm.reset();
      }, 600);
    });
  });

  /* === PROPERTY FILTER === */
  const filterBtn = document.querySelector('.filter-submit');
  if (filterBtn) {
    filterBtn.addEventListener('click', () => {
      const cards = document.querySelectorAll('.property-card');
      cards.forEach(card => {
        card.style.opacity = '0.3';
        card.style.transform = 'scale(0.97)';
      });
      setTimeout(() => {
        cards.forEach(card => {
          card.style.opacity = '';
          card.style.transform = '';
        });
      }, 600);
    });
  }

  /* === HERO PARALLAX (index only) === */
  const hero = document.querySelector('.hero-bg');
  if (hero) {
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;
      hero.style.transform = `translateY(${scrolled * 0.3}px)`;
    });
  }

  /* === CHANGEABLE PROPERTY IMAGES (temporary preview only; resets on refresh) === */
  const changeableImgWraps = document.querySelectorAll('.property-card-img.img-changeable');
  if (changeableImgWraps.length) {
    changeableImgWraps.forEach((wrap, index) => {
      const img = wrap.querySelector('img');

      // Intentionally no localStorage / persistence of any kind here.
      // The picked photo is only held in memory (the <img> element's
      // current src) for this page view, so a refresh always restores
      // the original markup image — true non-persistent preview.

      // Hidden native file input (not visible, triggered programmatically)
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.className = 'img-change-input';

      // Visible camera icon button
      const camBtn = document.createElement('button');
      camBtn.type = 'button';
      camBtn.className = 'img-change-btn';
      camBtn.setAttribute('aria-label', 'Change property photo');
      camBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>';

      wrap.appendChild(fileInput);
      wrap.appendChild(camBtn);

      camBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
      });

      fileInput.addEventListener('change', () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          // Swap the visible image immediately. Nothing is written to
          // storage, so this preview disappears on the next refresh.
          img.src = reader.result;
          camBtn.classList.add('img-change-saved');
          setTimeout(() => camBtn.classList.remove('img-change-saved'), 1800);
        };
        reader.readAsDataURL(file);
      });
    });
  }

  /* === SMOOTH SECTION INDICATOR === */
  const sections = document.querySelectorAll('section[id]');
  if (sections.length) {
    window.addEventListener('scroll', () => {
      const pos = window.scrollY + 150;
      sections.forEach(sec => {
        if (pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight) {
          document.querySelectorAll(`.nav-menu a[href="#${sec.id}"]`).forEach(a => a.classList.add('active'));
        }
      });
    });
  }

});
