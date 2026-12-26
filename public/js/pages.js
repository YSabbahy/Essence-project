
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

(function () {
  const stats = document.querySelectorAll('.stat-number[data-count-to]');
  if (!stats.length) return;

  function animateCount(el) {
    const target = parseFloat(el.dataset.countTo);
    const suffix = el.dataset.suffix || '';
    const duration = 1400;

    if (prefersReducedMotion) {
      el.textContent = target + suffix;
      return;
    }

    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    stats.forEach(el => observer.observe(el));
  } else {
    stats.forEach(animateCount);
  }
})();

(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const errorEl = document.getElementById('contact-form-error');
  const formView = document.getElementById('contact-form-view');
  const successView = document.getElementById('contact-success-view');
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (errorEl) errorEl.textContent = '';

    const name = document.getElementById('contact-name');
    const email = document.getElementById('contact-email');
    const message = document.getElementById('contact-message');

    const nameVal = name ? name.value.trim() : '';
    const emailVal = email ? email.value.trim() : '';
    const messageVal = message ? message.value.trim() : '';

    if (!nameVal || !emailVal || !messageVal) {
      if (errorEl) errorEl.textContent = 'Please fill in your name, email, and message.';
      return;
    }

    if (!emailPattern.test(emailVal)) {
      if (errorEl) errorEl.textContent = 'Please enter a valid email address.';
      return;
    }

    const subject = document.getElementById('contact-subject');

    try {
      const response = await fetch('http://localhost:5274/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameVal,
          email: emailVal,
          subject: subject ? subject.value : '',
          message: messageVal
        })
      });
      if (!response.ok) throw new Error('Message failed');

      if (formView) formView.classList.add('hidden');
      if (successView) successView.classList.remove('hidden');
    } catch (error) {
      console.error(error);
      if (errorEl) errorEl.textContent = 'Could not send your message. Please try again.';
    }
  });
})();

(function () {
  const timeline = document.querySelector('.timeline');
  const progress = document.querySelector('.timeline-progress');
  const steps = document.querySelectorAll('.timeline-step');
  if (!timeline || !steps.length) return;

  if ('IntersectionObserver' in window) {
    const stepObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) entry.target.classList.add('is-visible');
        });
      },
      { threshold: 0.4 }
    );
    steps.forEach(step => stepObserver.observe(step));
  } else {
    steps.forEach(step => step.classList.add('is-visible'));
  }

  if (!progress) return;

  function updateProgress() {
    const rect = timeline.getBoundingClientRect();
    const viewportH = window.innerHeight;
    const total = rect.height;

    const traveled = viewportH * 0.6 - rect.top;
    const ratio = Math.max(0, Math.min(1, traveled / total));
    progress.style.height = `${ratio * 100}%`;
  }

  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();
})();

(function () {
  const faqItems = document.querySelectorAll('.faq-item');
  if (!faqItems.length) return;

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    const wrap = item.querySelector('.faq-answer-wrap');
    if (!question || !wrap) return;

    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      faqItems.forEach(other => {
        if (other !== item) {
          other.classList.remove('open');
          const otherWrap = other.querySelector('.faq-answer-wrap');
          if (otherWrap) otherWrap.style.maxHeight = '0px';
        }
      });

      if (isOpen) {
        item.classList.remove('open');
        wrap.style.maxHeight = '0px';
      } else {
        item.classList.add('open');
        wrap.style.maxHeight = `${wrap.scrollHeight}px`;
      }
    });
  });

  const catButtons = document.querySelectorAll('.faq-cat-btn');
  const searchInput = document.getElementById('faq-search-input');
  const emptyState = document.getElementById('faq-empty-state');
  let activeCategory = 'all';

  function applyFilters() {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    let visibleCount = 0;

    faqItems.forEach(item => {
      const category = item.dataset.category || '';
      const text = item.textContent.toLowerCase();
      const matchesCategory = activeCategory === 'all' || category === activeCategory;
      const matchesQuery = !query || text.includes(query);
      const show = matchesCategory && matchesQuery;

      item.style.display = show ? '' : 'none';
      if (show) visibleCount += 1;
    });

    if (emptyState) emptyState.classList.toggle('show', visibleCount === 0);
  }

  catButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      catButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.category || 'all';
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
  }
})();
