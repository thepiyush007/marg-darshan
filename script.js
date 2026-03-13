document.addEventListener("DOMContentLoaded", function () {
  // ===== Mobile Navigation =====
  var hamburger = document.getElementById("hamburger");
  var navLinks = document.getElementById("navLinks");
  var overlay = document.getElementById("mobileOverlay");

  function closeMobileMenu() {
    hamburger.classList.remove("active");
    navLinks.classList.remove("active");
    overlay.classList.remove("active");
    document.body.style.overflow = "";
  }

  hamburger.addEventListener("click", function () {
    var isActive = navLinks.classList.contains("active");
    if (isActive) {
      closeMobileMenu();
    } else {
      hamburger.classList.add("active");
      navLinks.classList.add("active");
      overlay.classList.add("active");
      document.body.style.overflow = "hidden";
    }
  });

  overlay.addEventListener("click", closeMobileMenu);

  // Close menu when a link is clicked
  var navLinkItems = navLinks.querySelectorAll("a");
  navLinkItems.forEach(function (link) {
    link.addEventListener("click", closeMobileMenu);
  });

  // ===== Navbar scroll effect =====
  var navbar = document.querySelector(".navbar");
  window.addEventListener("scroll", function () {
    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });

  // ===== Smooth scrolling for anchor links =====
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      var targetId = this.getAttribute("href");
      if (targetId === "#") return;
      var target = document.querySelector(targetId);
      if (target) {
        var navHeight = navbar.offsetHeight;
        var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
        window.scrollTo({ top: targetPosition, behavior: "smooth" });
      }
    });
  });

  // ===== Intersection Observer for fade-in animations =====
  var fadeElements = document.querySelectorAll(".fade-in");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    fadeElements.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    // Fallback for older browsers
    fadeElements.forEach(function (el) {
      el.classList.add("visible");
    });
  }

  // ===== Appointment Form =====
  var appointmentForm = document.getElementById("appointmentForm");
  var formFields = document.getElementById("formFields");
  var formSuccess = document.getElementById("formSuccess");

  if (appointmentForm) {
    appointmentForm.addEventListener("submit", function (e) {
      e.preventDefault();

      // Basic validation
      var inputs = appointmentForm.querySelectorAll("[required]");
      var isValid = true;
      inputs.forEach(function (input) {
        if (!input.value.trim()) {
          isValid = false;
          input.style.borderColor = "#ef4444";
        } else {
          input.style.borderColor = "";
        }
      });

      if (!isValid) return;

      // Show success message
      formFields.style.display = "none";
      formSuccess.classList.add("show");

      // Reset form after 4 seconds
      setTimeout(function () {
        appointmentForm.reset();
        formFields.style.display = "block";
        formSuccess.classList.remove("show");
      }, 4000);
    });
  }

  // ===== Set minimum date for date picker to today =====
  var dateInput = document.getElementById("appointmentDate");
  if (dateInput) {
    var today = new Date().toISOString().split("T")[0];
    dateInput.setAttribute("min", today);
  }
});
