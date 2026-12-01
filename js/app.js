/**
 * app.js - المنظومة الرقمية لنقابة المهندسين بالبحيرة
 * الوظائف الرئيسية: التنقل، الخريطة الجغرافية، الفعاليات، الأخبار، البحث، الإحصائيات
 */

(function () {
  'use strict';

  // =========================================
  // INITIALIZATION
  // =========================================
  document.addEventListener('DOMContentLoaded', function () {
    initDate();
    initGovernorateSelector();
    initMobileMenu();
    initHeroParticles();
    initCounterAnimation();
    renderEventsList();
    renderNewsList();
    initScrollEffects();
    initFadeAnimations();
    initStickyHeader();
    registerServiceWorker();
  });

  // =========================================
  // DATE DISPLAY
  // =========================================
  function initDate() {
    const el = document.getElementById('currentDate');
    if (!el) return;
    const now = new Date();
    const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    el.textContent = now.toLocaleDateString('ar-EG', opts);
  }

  // =========================================
  // GOVERNORATE & DISTRICT SELECTOR
  // =========================================
  function initGovernorateSelector() {
    const govSelect = document.getElementById('governorateSelect');
    const distSelect = document.getElementById('districtSelect');
    if (!govSelect || !distSelect) return;

    // Populate governorates
    Object.keys(EGYPT_DATA).forEach(function (gov) {
      const opt = document.createElement('option');
      opt.value = gov;
      opt.textContent = 'محافظة ' + gov;
      if (EGYPT_DATA[gov].isDefault) {
        opt.selected = true;
      }
      govSelect.appendChild(opt);
    });

    // Set default districts
    updateDistricts();
  }

  // Global function for onchange
  window.updateDistricts = function () {
    const govSelect = document.getElementById('governorateSelect');
    const distSelect = document.getElementById('districtSelect');
    if (!govSelect || !distSelect) return;

    const selectedGov = govSelect.value;
    distSelect.innerHTML = '<option value="">-- اختر المركز --</option>';

    if (selectedGov && EGYPT_DATA[selectedGov]) {
      EGYPT_DATA[selectedGov].districts.forEach(function (dist) {
        const opt = document.createElement('option');
        opt.value = dist;
        opt.textContent = dist;
        distSelect.appendChild(opt);
      });

      // Auto-select first district for Beheira
      if (EGYPT_DATA[selectedGov].isDefault) {
        distSelect.value = EGYPT_DATA[selectedGov].districts[0];
      }
    }
  };

  // =========================================
  // MOBILE MENU
  // =========================================
  function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('mainNav');
    const overlay = document.getElementById('mobileOverlay');
    if (!btn || !nav) return;

    // Close on nav link click (mobile)
    const navLinks = nav.querySelectorAll('a');
    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth <= 768) {
          closeMobileMenu(nav, btn, overlay);
        }
      });
    });
  }

  window.toggleMobileMenu = function () {
    const btn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('mainNav');
    const overlay = document.getElementById('mobileOverlay');

    const isOpen = nav && nav.classList.contains('mobile-open');
    if (isOpen) {
      closeMobileMenu(nav, btn, overlay);
    } else {
      openMobileMenu(nav, btn, overlay);
    }
  };

  function openMobileMenu(nav, btn, overlay) {
    if (nav) nav.classList.add('mobile-open');
    if (btn) {
      btn.classList.add('active');
      btn.setAttribute('aria-expanded', 'true');
    }
    if (overlay) overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu(nav, btn, overlay) {
    if (nav) nav.classList.remove('mobile-open');
    if (btn) {
      btn.classList.remove('active');
      btn.setAttribute('aria-expanded', 'false');
    }
    if (overlay) overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  // =========================================
  // HERO PARTICLES
  // =========================================
  function initHeroParticles() {
    const container = document.getElementById('heroParticles');
    if (!container) return;

    for (let i = 0; i < 20; i++) {
      const p = document.createElement('div');
      p.className = 'hero-particle';
      const size = Math.random() * 60 + 10;
      p.style.cssText = [
        'width:' + size + 'px',
        'height:' + size + 'px',
        'left:' + Math.random() * 100 + '%',
        'animation-duration:' + (Math.random() * 15 + 10) + 's',
        'animation-delay:' + Math.random() * 10 + 's'
      ].join(';');
      container.appendChild(p);
    }
  }

  // =========================================
  // COUNTER ANIMATION
  // =========================================
  function initCounterAnimation() {
    const counters = document.querySelectorAll('.stat-number[data-target]');
    if (!counters.length) return;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(function (counter) {
      observer.observe(counter);
    });
  }

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const step = target / (duration / 16);
    let current = 0;

    const timer = setInterval(function () {
      current += step;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = Math.floor(current).toLocaleString('ar-EG');
    }, 16);
  }

  // =========================================
  // RENDER EVENTS LIST
  // =========================================
  function renderEventsList() {
    const container = document.getElementById('eventsList');
    if (!container || typeof EVENTS_DATA === 'undefined') return;

    container.innerHTML = EVENTS_DATA.map(function (ev) {
      return [
        '<div class="event-item fade-in" onclick="window.location.href=\'pages/events.html\'" role="button" tabindex="0" aria-label="' + ev.title + '">',
        '  <div class="event-date-box">',
        '    <span class="day">' + ev.day + '</span>',
        '    <span class="month">' + ev.month + '</span>',
        '  </div>',
        '  <div class="event-info">',
        '    <span class="badge badge-blue" style="margin-bottom:4px;font-size:.65rem">' + ev.category + '</span>',
        '    <h4>' + ev.title + '</h4>',
        '    <p><i class="fas fa-map-marker-alt" style="color:#E67E22;margin-left:4px"></i>' + ev.location + '</p>',
        '    <p class="event-time"><i class="fas fa-clock" style="margin-left:4px"></i>' + ev.time + '</p>',
        '  </div>',
        '</div>'
      ].join('\n');
    }).join('');
  }

  // =========================================
  // RENDER NEWS LIST
  // =========================================
  function renderNewsList() {
    const container = document.getElementById('newsList');
    if (!container || typeof NEWS_DATA === 'undefined') return;

    container.innerHTML = NEWS_DATA.map(function (item) {
      return [
        '<div class="news-item fade-in" onclick="window.location.href=\'pages/news.html\'" role="button" tabindex="0" aria-label="' + item.title + '">',
        '  <div class="news-img">',
        '    <i class="fas ' + item.icon + '"></i>',
        '  </div>',
        '  <div class="news-info">',
        '    <span class="news-category">' + item.category + '</span>',
        '    <h4>' + item.title + '</h4>',
        '    <p>' + item.excerpt.substring(0, 90) + '...</p>',
        '    <p class="news-meta"><i class="fas fa-calendar-alt" style="margin-left:4px"></i>' + item.date + '</p>',
        '  </div>',
        '</div>'
      ].join('\n');
    }).join('');
  }

  // =========================================
  // SEARCH
  // =========================================
  window.performSearch = function () {
    const input = document.getElementById('searchInput');
    if (!input) return;
    const query = input.value.trim().toLowerCase();
    if (!query) return;

    if (typeof SEARCH_INDEX === 'undefined') return;

    const results = SEARCH_INDEX.filter(function (item) {
      return (
        item.title.toLowerCase().includes(query) ||
        item.keywords.some(function (k) { return k.includes(query) || query.includes(k); })
      );
    });

    if (results.length > 0) {
      window.location.href = results[0].url;
    } else {
      showToast('لم يتم العثور على نتائج للبحث عن: ' + input.value, 'warning');
    }
  };

  // Allow search on Enter key
  document.addEventListener('DOMContentLoaded', function () {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') window.performSearch();
      });
    }
  });

  // =========================================
  // SCROLL EFFECTS
  // =========================================
  function initScrollEffects() {
    const scrollBtn = document.getElementById('scrollTopBtn');
    if (!scrollBtn) return;

    window.addEventListener('scroll', function () {
      if (window.scrollY > 400) {
        scrollBtn.classList.add('visible');
      } else {
        scrollBtn.classList.remove('visible');
      }
    }, { passive: true });
  }

  window.scrollToTop = function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // =========================================
  // FADE-IN ANIMATIONS (Intersection Observer)
  // =========================================
  function initFadeAnimations() {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          setTimeout(function () {
            entry.target.classList.add('visible');
          }, i * 80);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.fade-in, .service-card, .event-item, .news-item').forEach(function (el) {
      observer.observe(el);
    });
  }

  // =========================================
  // STICKY HEADER SCROLL BEHAVIOR
  // =========================================
  function initStickyHeader() {
    const header = document.getElementById('mainHeader');
    if (!header) return;

    let lastScroll = 0;
    window.addEventListener('scroll', function () {
      const currentScroll = window.scrollY;
      if (currentScroll > 100) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
      lastScroll = currentScroll;
    }, { passive: true });
  }

  // =========================================
  // TOAST NOTIFICATION
  // =========================================
  function showToast(message, type) {
    type = type || 'info';
    const colors = { info: '#1E5F8A', success: '#16a34a', warning: '#E67E22', error: '#dc2626' };

    const toast = document.createElement('div');
    toast.style.cssText = [
      'position:fixed',
      'bottom:80px',
      'left:50%',
      'transform:translateX(-50%)',
      'background:' + (colors[type] || colors.info),
      'color:white',
      'padding:12px 28px',
      'border-radius:999px',
      'font-family:Cairo,sans-serif',
      'font-size:.9rem',
      'font-weight:600',
      'z-index:9999',
      'box-shadow:0 8px 24px rgba(0,0,0,.2)',
      'animation:toastIn .3s ease'
    ].join(';');
    toast.textContent = message;

    if (!document.getElementById('toastStyle')) {
      const style = document.createElement('style');
      style.id = 'toastStyle';
      style.textContent = '@keyframes toastIn{from{opacity:0;transform:translateX(-50%) translateY(20px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}';
      document.head.appendChild(style);
    }

    document.body.appendChild(toast);
    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity .3s';
      setTimeout(function () { toast.remove(); }, 300);
    }, 3000);
  }

  window.showToast = showToast;

  // =========================================
  // SERVICE WORKER (PWA)
  // =========================================
  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        console.log('SW registered:', reg.scope);
      }).catch(function (err) {
        console.log('SW registration failed:', err);
      });
    }
  }

  // =========================================
  // SCROLL TO SECTION (Hero Button)
  // =========================================
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  });

})();


// =========================================
// MOBILE BOTTOM NAVIGATION BAR (PWA)
// =========================================
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('mobileBottomNav')) return;
    var inPages = window.location.pathname.indexOf('/pages/') !== -1;
    var prefix = inPages ? '' : 'pages/';
    var homeHref = inPages ? '../index.html' : 'index.html';
    var current = window.location.pathname.split('/').pop() || 'index.html';

    var nav = document.createElement('nav');
    nav.id = 'mobileBottomNav';
    nav.className = 'mobile-bottom-nav';
    nav.setAttribute('aria-label', 'التنقل السريع للموبايل');

    var items = [
      { href: homeHref, icon: 'fa-home', label: 'الرئيسية', match: 'index.html' },
      { href: prefix + 'digital-card.html', icon: 'fa-qrcode', label: 'بطاقتي QR', match: 'digital-card.html' },
      { href: prefix + 'discounts.html', icon: 'fa-tags', label: 'الخصومات', match: 'discounts.html' },
      { href: prefix + 'events.html', icon: 'fa-calendar-alt', label: 'الفعاليات', match: 'events.html' },
      { href: prefix + 'inquiry.html', icon: 'fa-user-circle', label: 'حسابي', match: 'inquiry.html' }
    ];

    nav.innerHTML = items.map(function (it) {
      var active = current === it.match ? ' class="active"' : '';
      return '<a href="' + it.href + '"' + active + '><i class="fas ' + it.icon + '"></i><span>' + it.label + '</span></a>';
    }).join('');

    document.body.appendChild(nav);
  });
})();
