/* ==============================
   ELDECO EOE — script.js
============================== */

document.addEventListener('DOMContentLoaded', () => {

  // ===== NAVBAR SCROLL =====
  const navbar = document.getElementById('navbar');

  const handleNavScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();


  // ===== HAMBURGER MENU =====
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.querySelector('.nav-links');
  let menuOpen = false;

  hamburger.addEventListener('click', () => {
    menuOpen = !menuOpen;
    if (menuOpen) {
      navLinks.style.display = 'flex';
      navLinks.style.flexDirection = 'column';
      navLinks.style.position = 'fixed';
      navLinks.style.top = '70px';
      navLinks.style.left = '0';
      navLinks.style.right = '0';
      navLinks.style.background = 'rgba(250,247,242,0.98)';
      navLinks.style.backdropFilter = 'blur(20px)';
      navLinks.style.padding = '24px 30px';
      navLinks.style.gap = '20px';
      navLinks.style.borderBottom = '1px solid #E5D9C0';
      navLinks.style.boxShadow = '0 10px 40px rgba(26,18,9,0.1)';
      navLinks.style.zIndex = '998';
      navLinks.style.animation = 'fadeInDown 0.3s ease';
      hamburger.children[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      hamburger.children[1].style.opacity = '0';
      hamburger.children[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      closeMenu();
    }
  });

  function closeMenu() {
    menuOpen = false;
    navLinks.removeAttribute('style');
    hamburger.children[0].style.transform = '';
    hamburger.children[1].style.opacity = '';
    hamburger.children[2].style.transform = '';
  }

  // Close menu on nav link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });


  // ===== SMOOTH SCROLL =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const offset = navbar.offsetHeight + 20;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });


  // ===== SCROLL REVEAL =====
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger sibling reveals
          const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal'));
          const index = siblings.indexOf(entry.target);
          const delay = Math.min(index * 80, 400);

          setTimeout(() => {
            entry.target.classList.add('visible');
          }, delay);

          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -60px 0px'
    }
  );

  revealElements.forEach(el => revealObserver.observe(el));


  // ===== GALLERY LIGHTBOX =====
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightboxOverlay = document.getElementById('lightboxOverlay');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxCounter = document.getElementById('lightboxCounter');

  const gallerySrcs = Array.from(galleryItems).map(item => item.querySelector('img').src);
  let currentGalleryIndex = 0;

  function openLightbox(index) {
    currentGalleryIndex = index;
    lightboxImg.src = gallerySrcs[index];
    lightboxCounter.textContent = `${index + 1} / ${gallerySrcs.length}`;
    lightboxOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightboxOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  function navigateGallery(dir) {
    currentGalleryIndex = (currentGalleryIndex + dir + gallerySrcs.length) % gallerySrcs.length;
    lightboxImg.style.animation = 'none';
    lightboxImg.offsetHeight; // reflow
    lightboxImg.style.animation = 'lightboxIn 0.4s ease';
    lightboxImg.src = gallerySrcs[currentGalleryIndex];
    lightboxCounter.textContent = `${currentGalleryIndex + 1} / ${gallerySrcs.length}`;
  }

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => {
      const index = parseInt(item.dataset.index);
      openLightbox(index);
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => navigateGallery(-1));
  lightboxNext.addEventListener('click', () => navigateGallery(1));

  lightboxOverlay.addEventListener('click', (e) => {
    if (e.target === lightboxOverlay) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightboxOverlay.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigateGallery(-1);
    if (e.key === 'ArrowRight') navigateGallery(1);
  });


  // ===== OTP MODAL SYSTEM =====
  const otpModal = document.getElementById('otpModal');
  const modalClose = document.getElementById('modalClose');
  const modalStepOTP = document.getElementById('modalStepOTP');
  const modalStepThankYou = document.getElementById('modalStepThankYou');
  const otpPhoneDisplay = document.getElementById('otpPhone');
  const otpInputs = document.querySelectorAll('.otp-digit');
  const verifyOtpBtn = document.getElementById('verifyOtpBtn');
  const otpError = document.getElementById('otpError');
  const resendTimer = document.getElementById('resendTimer');
  const resendBtn = document.getElementById('resendBtn');
  const thankYouCloseBtn = document.getElementById('thankYouCloseBtn');
  const thankyouDetails = document.getElementById('thankyouDetails');

  let generatedOTP = '';
  let currentFormData = {};
  let resendInterval = null;

  function generateOTP() {
    return String(Math.floor(1000 + Math.random() * 9000));
  }

  function maskPhone(phone) {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length >= 10) {
      const last4 = cleaned.slice(-4);
      return '******' + last4;
    }
    return phone;
  }

  function openModal(step) {
    // Reset all steps
    modalStepOTP.classList.remove('active');
    modalStepThankYou.classList.remove('active');

    if (step === 'otp') {
      modalStepOTP.classList.add('active');
    } else if (step === 'thankyou') {
      modalStepThankYou.classList.add('active');
    }

    otpModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    otpModal.classList.remove('active');
    document.body.style.overflow = '';
    clearInterval(resendInterval);
    resetOTPInputs();
  }

  function resetOTPInputs() {
    otpInputs.forEach(input => {
      input.value = '';
      input.classList.remove('error', 'success');
    });
    otpError.textContent = '';
  }

  function startResendTimer() {
    let seconds = 30;
    resendTimer.style.display = '';
    resendBtn.style.display = 'none';
    resendTimer.innerHTML = `Resend OTP in <strong>${seconds}s</strong>`;

    clearInterval(resendInterval);
    resendInterval = setInterval(() => {
      seconds--;
      resendTimer.innerHTML = `Resend OTP in <strong>${seconds}s</strong>`;
      if (seconds <= 0) {
        clearInterval(resendInterval);
        resendTimer.style.display = 'none';
        resendBtn.style.display = '';
      }
    }, 1000);
  }

  // OTP Input Behavior
  otpInputs.forEach((input, idx) => {
    input.addEventListener('input', (e) => {
      const val = e.target.value;
      // Allow only numbers
      if (!/^\d$/.test(val)) {
        e.target.value = '';
        return;
      }
      input.classList.remove('error');
      otpError.textContent = '';

      // Auto-focus next
      if (val && idx < otpInputs.length - 1) {
        otpInputs[idx + 1].focus();
      }
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !input.value && idx > 0) {
        otpInputs[idx - 1].focus();
      }
      if (e.key === 'Enter') {
        verifyOtpBtn.click();
      }
    });

    // Handle paste
    input.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData).getData('text').trim();
      if (/^\d{4}$/.test(pasted)) {
        otpInputs.forEach((inp, i) => {
          inp.value = pasted[i];
        });
        otpInputs[3].focus();
      }
    });
  });

  // Verify OTP
  verifyOtpBtn.addEventListener('click', () => {
    const enteredOTP = Array.from(otpInputs).map(i => i.value).join('');

    if (enteredOTP.length < 4) {
      otpError.textContent = 'Please enter all 4 digits';
      otpInputs.forEach(i => { if (!i.value) i.classList.add('error'); });
      return;
    }

    if (enteredOTP !== generatedOTP) {
      otpError.textContent = 'Invalid OTP. Please try again.';
      otpInputs.forEach(i => i.classList.add('error'));
      return;
    }

    // Success!
    otpInputs.forEach(i => i.classList.add('success'));
    verifyOtpBtn.disabled = true;
    verifyOtpBtn.innerHTML = `<svg class="spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><circle cx="12" cy="12" r="10" stroke-dasharray="60" stroke-dashoffset="20" opacity="0.3"/><path d="M12 2a10 10 0 0 1 10 10" stroke-dasharray="31.4" stroke-dashoffset="0"/></svg><span>Verifying...</span>`;

    setTimeout(() => {
      showThankYou();
      verifyOtpBtn.disabled = false;
      verifyOtpBtn.innerHTML = `<span>Verify OTP</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`;
    }, 1200);
  });

  // Resend OTP
  resendBtn.addEventListener('click', () => {
    generatedOTP = generateOTP();
    console.log('🔄 New OTP:', generatedOTP);
    resetOTPInputs();
    otpInputs[0].focus();
    startResendTimer();
  });

  // Show Thank You
  function showThankYou() {
    // Build details
    let detailsHTML = '';
    if (currentFormData.name) {
      detailsHTML += `<div class="thankyou-detail-row"><span class="td-label">Name</span><span class="td-value">${currentFormData.name}</span></div>`;
    }
    if (currentFormData.phone) {
      detailsHTML += `<div class="thankyou-detail-row"><span class="td-label">Phone</span><span class="td-value">${maskPhone(currentFormData.phone)}</span></div>`;
    }
    if (currentFormData.email) {
      detailsHTML += `<div class="thankyou-detail-row"><span class="td-label">Email</span><span class="td-value">${currentFormData.email}</span></div>`;
    }
    if (currentFormData.size) {
      detailsHTML += `<div class="thankyou-detail-row"><span class="td-label">Size</span><span class="td-value">${currentFormData.size}</span></div>`;
    }
    thankyouDetails.innerHTML = detailsHTML;

    modalStepOTP.classList.remove('active');
    modalStepThankYou.classList.add('active');
  }

  // Close handlers
  modalClose.addEventListener('click', closeModal);
  thankYouCloseBtn.addEventListener('click', closeModal);
  otpModal.addEventListener('click', (e) => {
    if (e.target === otpModal) closeModal();
  });


  // ===== FORM SUBMISSION =====
  const forms = document.querySelectorAll('#heroForm, #contactForm');

  forms.forEach(form => {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const btn = form.querySelector('.form-submit');
      const originalHTML = btn.innerHTML;

      // Collect form data
      const formData = new FormData(form);
      currentFormData = {
        name: formData.get('name') || '',
        phone: formData.get('phone') || '',
        email: formData.get('email') || '',
        size: formData.get('size') || '',
        message: formData.get('message') || ''
      };

      // Validate phone
      const phone = currentFormData.phone.replace(/\D/g, '');
      if (phone.length < 10) {
        const phoneInput = form.querySelector('[name="phone"]');
        phoneInput.style.borderColor = '#E53E3E';
        phoneInput.style.boxShadow = '0 0 0 3px rgba(229,62,62,0.1)';
        setTimeout(() => {
          phoneInput.style.borderColor = '';
          phoneInput.style.boxShadow = '';
        }, 2000);
        return;
      }

      // Loading state
      btn.innerHTML = `<svg class="spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><circle cx="12" cy="12" r="10" stroke-dasharray="60" stroke-dashoffset="20" opacity="0.3"/><path d="M12 2a10 10 0 0 1 10 10" stroke-dasharray="31.4" stroke-dashoffset="0"/></svg><span>Sending OTP...</span>`;
      btn.style.opacity = '0.8';
      btn.disabled = true;

      // Simulate OTP send
      setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.style.opacity = '';
        btn.disabled = false;

        // Generate OTP
        generatedOTP = generateOTP();
        console.log('📱 OTP sent:', generatedOTP);

        // Show phone in modal
        otpPhoneDisplay.textContent = maskPhone(currentFormData.phone);

        // Reset and open OTP modal
        resetOTPInputs();
        openModal('otp');
        startResendTimer();

        // Focus first OTP input
        setTimeout(() => otpInputs[0].focus(), 400);

        form.reset();
      }, 1500);
    });
  });


  // ===== SPIN ANIMATION FOR LOADER =====
  const style = document.createElement('style');
  style.textContent = `
    @keyframes spin { to { transform: rotate(360deg); } }
    .spin { animation: spin 0.9s linear infinite; }
    @keyframes fadeInDown {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(style);


  // ===== FLOATING BUTTONS ENTRANCE =====
  const floatingBtns = document.querySelector('.floating-btns');
  floatingBtns.style.opacity = '0';
  floatingBtns.style.transform = 'translateX(30px)';
  floatingBtns.style.transition = 'opacity 0.5s ease, transform 0.5s ease';

  setTimeout(() => {
    floatingBtns.style.opacity = '1';
    floatingBtns.style.transform = 'translateX(0)';
  }, 1200);


  // ===== PRICING CARD HOVER GLOW =====
  document.querySelectorAll('.pricing-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', `${x}%`);
      card.style.setProperty('--my', `${y}%`);
    });
  });


  // ===== NUMBER COUNT ANIMATION =====
  const counters = document.querySelectorAll('.ti-num');

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.counted) {
        entry.target.dataset.counted = true;
        animateCounter(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => counterObserver.observe(c));

  function animateCounter(el) {
    const text = el.textContent;
    const numMatch = text.match(/\d+/);
    if (!numMatch) return;

    const end = parseInt(numMatch[0]);
    const prefix = text.slice(0, numMatch.index);
    const suffix = text.slice(numMatch.index + numMatch[0].length);
    const duration = 1600;
    const start = performance.now();

    function update(timestamp) {
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * end);
      el.textContent = prefix + current.toLocaleString('en-IN') + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }


  // ===== PARALLAX HERO LINES =====
  const heroLines = document.querySelector('.hero-lines');
  if (heroLines) {
    window.addEventListener('scroll', () => {
      const offset = window.scrollY * 0.15;
      heroLines.style.transform = `translateY(${offset}px)`;
    }, { passive: true });
  }


  // ===== ACTIVE NAV HIGHLIGHT ON SCROLL =====
  const sections = document.querySelectorAll('section[id]');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        document.querySelectorAll('.nav-links a').forEach(a => {
          a.style.color = '';
          if (a.getAttribute('href') === `#${id}`) {
            a.style.color = 'var(--gold)';
          }
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => sectionObserver.observe(s));

});
