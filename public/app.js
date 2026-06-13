document.addEventListener('DOMContentLoaded', () => {
  // ----------------------------------------------------
  // 1. THEME SWITCHER (DARK / LIGHT MODE)
  // ----------------------------------------------------
  const themeToggle = document.getElementById('theme-toggle');
  const currentTheme = localStorage.getItem('theme') || 'light';

  // Apply saved theme on load
  if (currentTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.setAttribute('data-theme', 'light');
  }

  // Toggle theme click handler
  themeToggle.addEventListener('click', () => {
    let theme = 'light';
    if (document.documentElement.getAttribute('data-theme') === 'light') {
      theme = 'dark';
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
    localStorage.setItem('theme', theme);
  });

  // ----------------------------------------------------
  // 2. MOBILE MENU DRAWER
  // ----------------------------------------------------
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Toggle menu visibility
  mobileToggle.addEventListener('click', () => {
    mobileToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
  });

  // Close menu when links are clicked (useful for anchors on single-page site)
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileToggle.classList.remove('active');
      navMenu.classList.remove('active');
    });
  });

  // ----------------------------------------------------
  // 3. GET INVOLVED TABS SYSTEM
  // ----------------------------------------------------
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabTarget = btn.getAttribute('data-tab');

      // Update active tab buttons
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Update active tab content panels
      tabContents.forEach(content => {
        if (content.id === tabTarget) {
          content.classList.add('active');
        } else {
          content.classList.remove('active');
        }
      });
    });
  });

  // ----------------------------------------------------
  // 4. INTERACTIVE SPONSORSHIP CALCULATOR
  // ----------------------------------------------------
  const donationRange = document.getElementById('donation-range');
  const donationValue = document.getElementById('donation-value');
  const presetBtns = document.querySelectorAll('.preset-btn');
  
  // Impact display elements
  const mealCountEl = document.getElementById('impact-meals-count');
  const kitCountEl = document.getElementById('impact-kits-count');
  const padCountEl = document.getElementById('impact-pads-count');

  // Core costs used for calculation
  const MEAL_COST = 25;      // ₹25 per hot meal
  const HYGIENE_COST = 125;  // ₹125 per sanitation pack
  const KIT_COST = 1000;     // ₹1000 per school kit

  function updateCalculatorImpact(value) {
    // Sync slider value text
    donationValue.textContent = '₹' + parseInt(value).toLocaleString('en-IN');
    donationRange.value = value;

    // Calculate distributions
    const mealsProvided = Math.floor(value / MEAL_COST);
    const padsProvided = Math.floor(value / HYGIENE_COST);
    const schoolKitsProvided = Math.floor(value / KIT_COST);

    // Update UI elements
    mealCountEl.textContent = mealsProvided.toLocaleString('en-IN');
    padCountEl.textContent = padsProvided.toLocaleString('en-IN');
    kitCountEl.textContent = schoolKitsProvided.toLocaleString('en-IN');
  }

  // Handle slider movement
  donationRange.addEventListener('input', (e) => {
    const value = e.target.value;
    updateCalculatorImpact(value);
    
    // Clear active state from preset buttons if slider doesn't match presets
    presetBtns.forEach(btn => {
      if (parseInt(btn.getAttribute('data-value')) === parseInt(value)) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  });

  // Handle Preset buttons clicks
  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      presetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const val = btn.getAttribute('data-value');
      updateCalculatorImpact(val);
    });
  });

  // Initialize calculator to default (e.g. ₹2500)
  updateCalculatorImpact(2500);

  // ----------------------------------------------------
  // 5. TOAST NOTIFICATION UTILITY
  // ----------------------------------------------------
  const toastContainer = document.getElementById('toast-container');

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Icon
    const icon = document.createElement('span');
    icon.className = `toast-icon toast-icon-${type}`;
    icon.innerHTML = type === 'success' ? '✓' : 'ℹ';
    
    // Text
    const text = document.createElement('span');
    text.textContent = message;

    toast.appendChild(icon);
    toast.appendChild(text);
    toastContainer.appendChild(toast);

    // Remove toast after animation completes
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(15px)';
      toast.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      setTimeout(() => {
        toast.remove();
      }, 400);
    }, 3500);
  }

  // ----------------------------------------------------
  // 6. FORM HANDLERS (DONATE & VOLUNTEER)
  // ----------------------------------------------------
  const donationForm = document.getElementById('donation-form');
  const volunteerForm = document.getElementById('volunteer-form');

  if (donationForm) {
    donationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const donorName = document.getElementById('donor-name').value.trim();
      const donorEmail = document.getElementById('donor-email').value.trim();
      const donationAmt = donationRange.value;

      if (!donorName || !donorEmail) {
        showToast('Please fill out all required fields.', 'info');
        return;
      }

      // Simulate success callback
      showToast(`Thank you, ${donorName}! Your contribution of ₹${parseInt(donationAmt).toLocaleString('en-IN')} will bring change.`, 'success');
      donationForm.reset();
      updateCalculatorImpact(2500); // Reset calculator to default
      
      // Reset active preset button
      presetBtns.forEach(b => {
        if (b.getAttribute('data-value') === '2500') {
          b.classList.add('active');
        } else {
          b.classList.remove('active');
        }
      });
    });
  }

  if (volunteerForm) {
    volunteerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const volName = document.getElementById('vol-name').value.trim();
      const volEmail = document.getElementById('vol-email').value.trim();
      const volPhone = document.getElementById('vol-phone').value.trim();
      const volInterest = document.getElementById('vol-interest').value;
      const volMessage = document.getElementById('vol-message').value.trim();

      if (!volName || !volEmail || !volPhone || !volInterest) {
        showToast('Please fill out all required fields.', 'info');
        return;
      }

      // Send to backend API
      fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: volName,
          email: volEmail,
          phone: volPhone,
          interest: volInterest,
          message: volMessage
        })
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          showToast(`Welcome to NayePankh, ${volName}! Your registration was successful.`, 'success');
          volunteerForm.reset();
        } else {
          showToast(data.message || 'Registration failed. Please check details.', 'info');
        }
      })
      .catch(error => {
        console.error('Registration Error:', error);
        showToast('Network error. Could not connect to the server.', 'info');
      });
    });
  }

  // ----------------------------------------------------
  // 7. FAQ ACCORDION TRANSITIONS
  // ----------------------------------------------------
  const faqHeaders = document.querySelectorAll('.faq-header');

  faqHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const faqItem = header.parentElement;
      const faqContent = faqItem.querySelector('.faq-content');
      const isActive = faqItem.classList.contains('active');

      // Close all other FAQs
      document.querySelectorAll('.faq-item').forEach(item => {
        item.classList.remove('active');
        item.querySelector('.faq-content').style.maxHeight = null;
      });

      // Toggle current FAQ
      if (!isActive) {
        faqItem.classList.add('active');
        // Set height to scrollHeight for smooth transition
        faqContent.style.maxHeight = faqContent.scrollHeight + "px";
      }
    });
  });

  // ----------------------------------------------------
  // 8. SCROLL REVEAL (INTERSECTION OBSERVER)
  // ----------------------------------------------------
  const revealElements = document.querySelectorAll('.reveal');
  
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        // Once revealed, we can unobserve if we want it to stay
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // ----------------------------------------------------
  // 9. ANIMATED STATS COUNTER
  // ----------------------------------------------------
  const statsSection = document.querySelector('.impact-panel');
  const statNumbers = document.querySelectorAll('.stat-count');
  let countsAnimated = false;

  function animateCounters() {
    statNumbers.forEach(stat => {
      const target = parseInt(stat.getAttribute('data-target'));
      const duration = 2000; // 2 seconds
      const stepTime = 30; // Milliseconds per update
      const steps = Math.ceil(duration / stepTime);
      const increment = target / steps;
      let current = 0;
      let step = 0;

      const timer = setInterval(() => {
        step++;
        current += increment;
        
        if (step >= steps) {
          clearInterval(timer);
          stat.textContent = target.toLocaleString('en-IN');
        } else {
          stat.textContent = Math.floor(current).toLocaleString('en-IN');
        }
      }, stepTime);
    });
  }

  // Observer to start counters when panel scrolls into view
  if (statsSection && statNumbers.length > 0) {
    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !countsAnimated) {
          animateCounters();
          countsAnimated = true;
          statsObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.3
    });

    statsObserver.observe(statsSection);
  }
});
