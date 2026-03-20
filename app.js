/* ============================================
   FIXMAN APPLIANCE REPAIR — App JS
   ============================================ */

(function() {
  'use strict';

  // =============================================
  // THEME TOGGLE
  // =============================================
  const themeToggle = document.querySelector('[data-theme-toggle]');
  const root = document.documentElement;
  let currentTheme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  root.setAttribute('data-theme', currentTheme);
  updateThemeIcon();

  if (themeToggle) {
    themeToggle.addEventListener('click', function() {
      currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', currentTheme);
      themeToggle.setAttribute('aria-label', 'Switch to ' + (currentTheme === 'dark' ? 'light' : 'dark') + ' mode');
      updateThemeIcon();
    });
  }

  function updateThemeIcon() {
    if (!themeToggle) return;
    themeToggle.innerHTML = currentTheme === 'dark'
      ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
      : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }

  // =============================================
  // HEADER SCROLL STATE
  // =============================================
  const header = document.getElementById('header');
  let lastScroll = 0;

  window.addEventListener('scroll', function() {
    const scrollY = window.scrollY;
    
    if (scrollY > 50) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
    
    lastScroll = scrollY;
  }, { passive: true });

  // =============================================
  // MOBILE MENU
  // =============================================
  const menuToggle = document.getElementById('menuToggle');
  const menuClose = document.getElementById('menuClose');
  const mobileNav = document.getElementById('mobileNav');
  const mobileLinks = document.querySelectorAll('[data-mobile-link]');

  if (menuToggle) {
    menuToggle.addEventListener('click', function() {
      mobileNav.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  }

  if (menuClose) {
    menuClose.addEventListener('click', closeMobileMenu);
  }

  mobileLinks.forEach(function(link) {
    link.addEventListener('click', closeMobileMenu);
  });

  function closeMobileMenu() {
    mobileNav.classList.remove('active');
    document.body.style.overflow = '';
  }

  // =============================================
  // SCROLL REVEAL ANIMATIONS
  // =============================================
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  
  const revealObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -60px 0px'
  });

  revealElements.forEach(function(el) {
    revealObserver.observe(el);
  });

  // =============================================
  // COUNTER ANIMATION
  // =============================================
  const counters = document.querySelectorAll('[data-counter]');
  let countersAnimated = false;

  const counterObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting && !countersAnimated) {
        countersAnimated = true;
        animateCounters();
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  if (counters.length > 0) {
    counterObserver.observe(counters[0].closest('.stats'));
  }

  function animateCounters() {
    counters.forEach(function(counter) {
      const target = parseInt(counter.getAttribute('data-counter'), 10);
      const suffix = counter.getAttribute('data-suffix') || '';
      const duration = 1500;
      const startTime = performance.now();

      function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        
        counter.textContent = current.toLocaleString() + suffix;
        
        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target.toLocaleString() + suffix;
        }
      }

      requestAnimationFrame(updateCounter);
    });
  }

  // =============================================
  // TESTIMONIALS CAROUSEL
  // =============================================
  const track = document.getElementById('testimonialTrack');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  let currentSlide = 0;

  function getVisibleCards() {
    const width = window.innerWidth;
    if (width >= 1024) return 3;
    if (width >= 768) return 2;
    return 1;
  }

  function getTotalCards() {
    return track ? track.children.length : 0;
  }

  function updateCarousel() {
    if (!track) return;
    const visible = getVisibleCards();
    const total = getTotalCards();
    const maxSlide = Math.max(0, total - visible);
    
    if (currentSlide > maxSlide) currentSlide = maxSlide;
    
    const percentage = (currentSlide * 100) / total;
    track.style.transform = 'translateX(-' + percentage + '%)';
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', function() {
      if (currentSlide > 0) {
        currentSlide--;
        updateCarousel();
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function() {
      const visible = getVisibleCards();
      const total = getTotalCards();
      const maxSlide = Math.max(0, total - visible);
      
      if (currentSlide < maxSlide) {
        currentSlide++;
        updateCarousel();
      }
    });
  }

  window.addEventListener('resize', updateCarousel);

  // Auto-advance carousel every 5 seconds
  setInterval(function() {
    const visible = getVisibleCards();
    const total = getTotalCards();
    const maxSlide = Math.max(0, total - visible);
    
    currentSlide = currentSlide >= maxSlide ? 0 : currentSlide + 1;
    updateCarousel();
  }, 5000);

  // =============================================
  // FAQ ACCORDION
  // =============================================
  const faqItems = document.querySelectorAll('.faq-item__question');

  faqItems.forEach(function(btn) {
    btn.addEventListener('click', function() {
      const parent = this.closest('.faq-item');
      const isActive = parent.classList.contains('active');
      
      // Close all
      document.querySelectorAll('.faq-item.active').forEach(function(item) {
        item.classList.remove('active');
        item.querySelector('.faq-item__question').setAttribute('aria-expanded', 'false');
      });
      
      // Toggle current
      if (!isActive) {
        parent.classList.add('active');
        this.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // =============================================
  // SCROLL TO TOP
  // =============================================
  const scrollTopBtn = document.getElementById('scrollTop');

  window.addEventListener('scroll', function() {
    if (window.scrollY > 500) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  }, { passive: true });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // =============================================
  // CONTACT FORM HANDLER
  // =============================================
  window.handleFormSubmit = function(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalHTML = btn.innerHTML;
    
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> Message Sent!';
    btn.style.background = '#2d9a3e';
    
    setTimeout(function() {
      btn.innerHTML = originalHTML;
      btn.style.background = '';
      e.target.reset();
    }, 3000);
  };

})();
