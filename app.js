document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const siteHeader = document.getElementById('siteHeader');

  /* =========================================================
     1. Mobile Header Scroll Glass + Reversible GSAP Burger Menu
     ========================================================= */
  const updateHeaderScroll = () => {
    if (!siteHeader) return;
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  const burgerBtn = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  if (burgerBtn && mobileMenu) {
    const lineTop = burgerBtn.querySelector('.burger-line--top');
    const lineMid = burgerBtn.querySelector('.burger-line--mid');
    const lineBot = burgerBtn.querySelector('.burger-line--bot');
    const menuLinks = mobileMenu.querySelectorAll('.js-menu-link');

    let isMenuOpen = false;
    let menuTl = null;

    const lockBodyScroll = () => {
      const sbWidth = window.innerWidth - document.documentElement.clientWidth;
      document.documentElement.classList.add('menu-open');
      if (sbWidth > 0) {
        document.body.style.paddingRight = `${sbWidth}px`;
        if (siteHeader) siteHeader.style.paddingRight = `calc(var(--pad-x) + ${sbWidth}px)`;
      }
      document.documentElement.style.overflow = 'hidden';
    };

    const unlockBodyScroll = () => {
      document.documentElement.classList.remove('menu-open');
      document.documentElement.style.overflow = '';
      document.body.style.paddingRight = '';
      if (siteHeader) siteHeader.style.paddingRight = '';
    };

    if (window.gsap && !prefersReduced) {
      gsap.set(menuLinks, { y: 22, opacity: 0 });
      menuTl = gsap.timeline({
        paused: true,
        defaults: { overwrite: 'auto' },
        onReverseComplete: () => {
          mobileMenu.classList.remove('is-open');
          mobileMenu.setAttribute('aria-hidden', 'true');
          unlockBodyScroll();
        },
      });

      // Middle line retreats right -> left
      menuTl.to(lineMid, {
        scaleX: 0,
        opacity: 0,
        duration: 0.22,
        ease: 'power2.in',
      }, 0);

      // Top & bottom bars close behind it with left ends anchored
      menuTl.to(lineTop, {
        rotation: 45,
        duration: 0.32,
        ease: 'power3.out',
      }, 0.06);

      menuTl.to(lineBot, {
        rotation: -45,
        duration: 0.32,
        ease: 'power3.out',
      }, 0.06);

      menuTl.to(mobileMenu, {
        clipPath: 'inset(0% 0% 0% 0%)',
        opacity: 1,
        duration: 0.42,
        ease: 'power3.inOut',
      }, 0);

      menuTl.to(menuLinks, {
        y: 0,
        opacity: 1,
        duration: 0.34,
        stagger: 0.045,
        ease: 'power3.out',
      }, 0.14);
    }

    const setMenuState = (open) => {
      if (open === isMenuOpen) return;
      isMenuOpen = open;
      burgerBtn.setAttribute('aria-expanded', String(open));
      burgerBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');

      if (menuTl) {
        if (open) {
          lockBodyScroll();
          mobileMenu.classList.add('is-open');
          mobileMenu.setAttribute('aria-hidden', 'false');
          menuTl.timeScale(1).play();
        } else {
          menuTl.timeScale(1.15).reverse();
        }
      } else {
        if (open) {
          lockBodyScroll();
          mobileMenu.classList.add('is-open');
          mobileMenu.style.clipPath = 'inset(0% 0% 0% 0%)';
          mobileMenu.style.opacity = '1';
          mobileMenu.setAttribute('aria-hidden', 'false');
          if (lineMid) lineMid.style.opacity = '0';
          if (lineTop) lineTop.style.transform = 'rotate(45deg)';
          if (lineBot) lineBot.style.transform = 'rotate(-45deg)';
        } else {
          mobileMenu.classList.remove('is-open');
          mobileMenu.style.clipPath = 'inset(0% 0% 100% 0%)';
          mobileMenu.style.opacity = '0';
          mobileMenu.setAttribute('aria-hidden', 'true');
          if (lineMid) lineMid.style.opacity = '1';
          if (lineTop) lineTop.style.transform = 'none';
          if (lineBot) lineBot.style.transform = 'none';
          unlockBodyScroll();
        }
      }
    };

    burgerBtn.addEventListener('click', () => setMenuState(!isMenuOpen));

    menuLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isMenuOpen) setMenuState(false);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 640 && isMenuOpen) setMenuState(false);
    });
  }

  /* =========================================================
     2. Subtle Magnetic CTA Micro-Motion (Restrained ±4px / ±3px)
     ========================================================= */
  if (window.gsap && !prefersReduced && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.js-magnetic-cta').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.45, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.45, ease: 'power3.out' });

      btn.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const rect = btn.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        xTo(relX * 8);
        yTo(relY * 6);
      });

      btn.addEventListener('pointerleave', () => {
        xTo(0);
        yTo(0);
      });
    });
  }

  /* =========================================================
     3. Smooth Anchor Navigation (reliable Back To Home)
     ========================================================= */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      if (targetId === '#home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* =========================================================
     4. Works Slider: 60 FPS GSAP Scroll + rAF Inertia Drag + Touch Swipe
     ========================================================= */
  const worksViewport = document.getElementById('worksViewport');
  const worksTrack = document.getElementById('worksTrack');
  const worksPrev = document.getElementById('worksPrev');
  const worksNext = document.getElementById('worksNext');

  if (worksViewport && worksTrack) {
    let activeTween = null;

    const getStepWidth = () => {
      const firstCard = worksTrack.querySelector('.work-card');
      if (!firstCard) return 440;
      const trackStyle = window.getComputedStyle(worksTrack);
      const gap = parseFloat(trackStyle.columnGap || trackStyle.gap || '24') || 24;
      return firstCard.getBoundingClientRect().width + gap;
    };

    const animateScrollTo = (targetX) => {
      const maxScroll = Math.max(0, worksViewport.scrollWidth - worksViewport.clientWidth);
      const clamped = Math.max(0, Math.min(maxScroll, targetX));

      if (activeTween) activeTween.kill();

      if (window.gsap && !prefersReduced) {
        worksViewport.classList.add('is-animating');
        activeTween = gsap.to(worksViewport, {
          scrollLeft: clamped,
          duration: 0.72,
          ease: 'power3.out',
          overwrite: true,
          onComplete: () => {
            worksViewport.classList.remove('is-animating');
            activeTween = null;
          },
          onInterrupt: () => {
            worksViewport.classList.remove('is-animating');
            activeTween = null;
          },
        });
      } else {
        worksViewport.scrollTo({ left: clamped, behavior: 'smooth' });
      }
    };

    const scrollSliderBy = (dir) => {
      const step = getStepWidth();
      const maxScroll = Math.max(0, worksViewport.scrollWidth - worksViewport.clientWidth);
      const maxIndex = Math.max(0, Math.round(maxScroll / step));
      const currentIndex = Math.round(worksViewport.scrollLeft / step);

      let targetIndex = currentIndex + dir;
      if (targetIndex > maxIndex) targetIndex = 0;
      if (targetIndex < 0) targetIndex = maxIndex;

      animateScrollTo(Math.min(maxScroll, targetIndex * step));
    };

    if (worksPrev) worksPrev.addEventListener('click', () => scrollSliderBy(-1));
    if (worksNext) worksNext.addEventListener('click', () => scrollSliderBy(1));

    // Smooth rAF-synced Mouse / Pointer Drag with gentle inertia snap
    let isPointerDown = false;
    let startX = 0;
    let startScrollLeft = 0;
    let targetScrollLeft = 0;
    let lastClientX = 0;
    let velocity = 0;
    let rafId = null;

    const applyDragFrame = () => {
      worksViewport.scrollLeft = targetScrollLeft;
      rafId = null;
    };

    worksViewport.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      if (activeTween) activeTween.kill();
      isPointerDown = true;
      startX = e.clientX;
      lastClientX = e.clientX;
      velocity = 0;
      startScrollLeft = worksViewport.scrollLeft;
      targetScrollLeft = startScrollLeft;
      worksViewport.classList.add('is-dragging');
      worksViewport.setPointerCapture(e.pointerId);
    });

    worksViewport.addEventListener('pointermove', (e) => {
      if (!isPointerDown || e.pointerType === 'touch') return;
      const dx = e.clientX - startX;
      velocity = e.clientX - lastClientX;
      lastClientX = e.clientX;
      targetScrollLeft = startScrollLeft - dx * 1.1;
      if (!rafId) {
        rafId = requestAnimationFrame(applyDragFrame);
      }
    });

    const endDrag = (e) => {
      if (!isPointerDown) return;
      isPointerDown = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      worksViewport.classList.remove('is-dragging');
      if (e && e.pointerId !== undefined && worksViewport.hasPointerCapture(e.pointerId)) {
        worksViewport.releasePointerCapture(e.pointerId);
      }

      // Smooth inertia glide snapped cleanly to the nearest card
      const step = getStepWidth();
      const projected = worksViewport.scrollLeft - velocity * 8;
      const nearestIndex = Math.round(projected / step);
      animateScrollTo(nearestIndex * step);
    };

    worksViewport.addEventListener('pointerup', endDrag);
    worksViewport.addEventListener('pointercancel', endDrag);
  }

  /* =========================================================
     5. FAQ Accordion (Header toggles; Answer stays selectable/copyable)
     ========================================================= */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const panel = item.querySelector('.faq-panel');
    if (!trigger || !panel) return;

    trigger.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');

      faqItems.forEach((other) => {
        if (other !== item && other.classList.contains('is-open')) {
          other.classList.remove('is-open');
          const otherTrigger = other.querySelector('.faq-trigger');
          const otherPanel = other.querySelector('.faq-panel');
          if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
          if (otherPanel) otherPanel.style.maxHeight = '0px';
        }
      });

      item.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
      panel.style.maxHeight = willOpen ? `${panel.scrollHeight}px` : '0px';
    });
  });

  /* =========================================================
     6. USD Budget Input UX + Contact Form Validation
     ========================================================= */
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const budgetField = document.getElementById('budgetField');
  const budgetInput = contactForm ? contactForm.elements.budget : null;

  if (budgetInput && budgetField) {
    const syncBudgetState = () => {
      // Strip stray $ signs so user never sees "$$350" next to our fixed $ prefix
      const cleaned = budgetInput.value.replace(/\$/g, '').replace(/[^0-9.,\-\s–]/g, '');
      if (cleaned !== budgetInput.value) {
        budgetInput.value = cleaned;
      }
      budgetField.classList.toggle('has-value', cleaned.trim().length > 0);
    };

    budgetInput.addEventListener('input', syncBudgetState);
    syncBudgetState();
  }

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = contactForm.elements.name.value.trim();
      const email = contactForm.elements.email.value.trim();
      const message = contactForm.elements.message.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      if (!name || !email || !message) {
        formStatus.textContent = 'Please fill in your name, email, and message.';
        formStatus.classList.add('is-error');
        return;
      }

      if (!emailRegex.test(email)) {
        formStatus.textContent = 'Please enter a valid email address.';
        formStatus.classList.add('is-error');
        return;
      }

      formStatus.classList.remove('is-error');
      formStatus.textContent = 'Message sent! We will get back to you shortly.';
      contactForm.reset();
      if (budgetField) budgetField.classList.remove('has-value');
    });
  }

  /* =========================================================
     7. Free Interactive English Map (Leaflet + CartoDB Positron + Google-style Pin)
     ========================================================= */
  const mapEl = document.getElementById('workshopMap');
  if (mapEl && window.L) {
    // San Francisco Civic Center / Public Square area
    const workshopCoords = [37.7793, -122.4193];

    const map = L.map(mapEl, {
      center: workshopCoords,
      zoom: 15,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    // Esri World Light Gray Canvas: 100% free, zero API key, ultra-minimalist English street map (no yellow roads, no POI clutter)
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      attribution: '&copy; Esri, HERE, Garmin, OpenStreetMap',
      maxZoom: 16,
    }).addTo(map);

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 16,
      pane: 'overlayPane',
    }).addTo(map);

    // Classic Google Maps style teardrop pin in brand accent orange (#FE7951)
    const gmapsPinSvg = `
      <svg width="34" height="46" viewBox="0 0 34 46" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 5px 8px rgba(0,0,0,0.28));">
        <path d="M17 1C8.163 1 1 8.163 1 17C1 28.6 17 44.5 17 44.5C17 44.5 33 28.6 33 17C33 8.163 25.837 1 17 1Z" fill="#FE7951" stroke="#D95B35" stroke-width="1.4"/>
        <circle cx="17" cy="17" r="6" fill="#FFFFFF"/>
      </svg>
    `;

    const pinIcon = L.divIcon({
      className: 'gmaps-pin-icon',
      html: gmapsPinSvg,
      iconSize: [34, 46],
      iconAnchor: [17, 45],
      popupAnchor: [0, -40],
    });

    L.marker(workshopCoords, { icon: pinIcon })
      .addTo(map)
      .bindPopup('<strong>Typer. Workshop</strong><br/>NX 234 Public Square, San Francisco');
  }

  /* =========================================================
     8. Smooth GSAP Scroll & Entrance Animations
     ========================================================= */
  if (window.gsap && !prefersReduced) {
    if (window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    gsap.from('.js-hero-reveal', {
      y: 26,
      opacity: 0,
      duration: 0.75,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    gsap.from('.js-hero-kb', {
      y: 30,
      opacity: 0,
      duration: 0.9,
      delay: 0.15,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    gsap.utils.toArray('.js-reveal').forEach((el) => {
      gsap.from(el, {
        y: 24,
        opacity: 0,
        duration: 0.65,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
      });
    });

    gsap.from('.js-process-kb', {
      y: 32,
      opacity: 0,
      duration: 0.85,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: '.process-layout',
        start: 'top 82%',
        once: true,
      },
    });

    gsap.from('.js-step', {
      y: 20,
      opacity: 0,
      duration: 0.55,
      stagger: 0.08,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: '.process-steps',
        start: 'top 84%',
        once: true,
      },
    });

    gsap.from('.js-work-card', {
      y: 30,
      opacity: 0,
      duration: 0.65,
      stagger: 0.08,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: '.works-track',
        start: 'top 86%',
        once: true,
      },
    });

    gsap.from('.js-faq-item', {
      y: 22,
      opacity: 0,
      duration: 0.5,
      stagger: 0.08,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: '.faq-list',
        start: 'top 84%',
        once: true,
      },
    });

    gsap.from('.js-contact-el', {
      y: 26,
      opacity: 0,
      duration: 0.65,
      stagger: 0.14,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: '.contact-layout',
        start: 'top 84%',
        once: true,
      },
    });
  }
});
