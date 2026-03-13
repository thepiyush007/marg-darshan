document.addEventListener('DOMContentLoaded', function () {
  // ===== Navbar scroll effect =====
  var navbar = document.getElementById('navbar');
  window.addEventListener('scroll', function () {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // ===== Mobile menu =====
  var menuToggle = document.getElementById('menuToggle');
  var navLinks = document.getElementById('navLinks');
  var navOverlay = document.getElementById('navOverlay');

  function openMenu() {
    navLinks.classList.add('active');
    navOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    navLinks.classList.remove('active');
    navOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  menuToggle.addEventListener('click', function () {
    if (navLinks.classList.contains('active')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  navOverlay.addEventListener('click', closeMenu);

  // Close menu when a nav link is clicked
  var navLinkItems = navLinks.querySelectorAll('a');
  navLinkItems.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // ===== Appointment form =====
  var appointmentForm = document.getElementById('appointmentForm');
  var formMessage = document.getElementById('formMessage');

  appointmentForm.addEventListener('submit', function (e) {
    e.preventDefault();

    var name = document.getElementById('patientName').value.trim();
    var phone = document.getElementById('patientPhone').value.trim();
    var date = document.getElementById('appointmentDate').value;
    var service = document.getElementById('appointmentService').value;

    if (!name || !phone || !date || !service) {
      formMessage.textContent = 'Please fill in all required fields.';
      formMessage.className = 'form-message error';
      return;
    }

    // Phone validation: allow digits, spaces, dashes, plus sign, min 10 digits
    var phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      formMessage.textContent = 'Please enter a valid phone number.';
      formMessage.className = 'form-message error';
      return;
    }

    // Simulate successful submission
    formMessage.textContent =
      'Thank you, ' + name + '! Your appointment request has been received. We will confirm shortly.';
    formMessage.className = 'form-message success';
    appointmentForm.reset();

    // Hide message after 6 seconds
    setTimeout(function () {
      formMessage.className = 'form-message';
    }, 6000);
  });

  // ===== Set min date for appointment to today =====
  var dateInput = document.getElementById('appointmentDate');
  var today = new Date().toISOString().split('T')[0];
  dateInput.setAttribute('min', today);

  // ===== Smooth scroll for anchor links =====
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId === '#') return;
      var target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        var navHeight = navbar.offsetHeight;
        var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth',
        });
      }
    });
  });
});
