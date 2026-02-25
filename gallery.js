
(function () {
  'use strict';

  /* ── DOM refs ── */
  const gallery    = document.getElementById('gallery');
  const lightbox   = document.getElementById('lightbox');
  const backdrop   = document.getElementById('lb-backdrop');
  const lbImg      = document.getElementById('lb-img');
  const lbTitle    = document.getElementById('lb-title');
  const lbCat      = document.getElementById('lb-cat');
  const lbCounter  = document.getElementById('lb-counter');
  const lbClose    = document.getElementById('lb-close');
  const lbPrev     = document.getElementById('lb-prev');
  const lbNext     = document.getElementById('lb-next');
  const filterBtns = document.querySelectorAll('.filter-btn');

  /* ── State ── */
  let visibleItems = [];  // currently shown gallery items
  let currentIndex = 0;   // index within visibleItems

  /* ── Build visible items list ── */
  function updateVisibleItems() {
    visibleItems = Array.from(gallery.querySelectorAll('.gallery-item:not(.hidden)'));
  }

  /* ═══════════════════════════
     FILTER LOGIC
  ═══════════════════════════ */
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active button
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      const items  = gallery.querySelectorAll('.gallery-item');

      items.forEach((item, i) => {
        const match = filter === 'all' || item.dataset.category === filter;
        if (match) {
          item.classList.remove('hidden');
          // Re-trigger fade animation
          item.style.animation = 'none';
          item.offsetHeight; // reflow
          item.style.animation = `fadeUp 0.45s ease ${i * 0.05}s both`;
        } else {
          item.classList.add('hidden');
        }
      });

      updateVisibleItems();
    });
  });

  /* ═══════════════════════════
     LIGHTBOX LOGIC
  ═══════════════════════════ */
  function openLightbox(index) {
    currentIndex = index;
    renderLightbox();
    lightbox.classList.add('open');
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
    // Return focus to the gallery item that was open
    if (visibleItems[currentIndex]) {
      visibleItems[currentIndex].focus();
    }
  }

  function navigate(dir) {
    currentIndex = (currentIndex + dir + visibleItems.length) % visibleItems.length;
    renderLightbox();
  }

  function renderLightbox() {
    const item  = visibleItems[currentIndex];
    if (!item) return;

    const img   = item.querySelector('img');
    const title = item.querySelector('.img-title').textContent;
    const cat   = item.querySelector('.img-cat').textContent;

    // Fade swap
    lbImg.style.opacity = '0';
    lbImg.style.transform = 'scale(0.97)';

    // Use high-res version if possible
    const src = img.src.replace(/w=\d+/, 'w=1400');
    lbImg.src = src;
    lbImg.alt = img.alt;

    lbImg.onload = () => {
      lbImg.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
      lbImg.style.opacity = '1';
      lbImg.style.transform = 'scale(1)';
    };

    lbTitle.textContent   = title;
    lbCat.textContent     = cat;
    lbCounter.textContent = `${currentIndex + 1} / ${visibleItems.length}`;
  }

  /* ── Click on gallery items ── */
  gallery.addEventListener('click', e => {
    const item = e.target.closest('.gallery-item');
    if (!item || item.classList.contains('hidden')) return;
    updateVisibleItems();
    const idx = visibleItems.indexOf(item);
    if (idx !== -1) openLightbox(idx);
  });

  /* ── Make items keyboard accessible ── */
  gallery.querySelectorAll('.gallery-item').forEach(item => {
    item.setAttribute('tabindex', '0');
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        item.click();
      }
    });
  });

  /* ── Lightbox controls ── */
  lbClose.addEventListener('click', closeLightbox);
  backdrop.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => navigate(-1));
  lbNext.addEventListener('click', () => navigate(1));

  /* ── Keyboard navigation ── */
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    switch (e.key) {
      case 'Escape':     closeLightbox();  break;
      case 'ArrowLeft':  navigate(-1);     break;
      case 'ArrowRight': navigate(1);      break;
    }
  });

  /* ── Touch / swipe support ── */
  let touchStartX = 0;

  lightbox.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  lightbox.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) navigate(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* ── Init ── */
  updateVisibleItems();

})();
