(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");
  const backdrop = document.querySelector(".nav-backdrop");
  const modal = document.getElementById("excerpt-modal");
  const excerptLinks = document.querySelectorAll('a[href="#excerpt"], a[href="../#excerpt"]');

  const isMobileNav = () => window.matchMedia("(max-width: 980px)").matches;

  const clearNavPlacement = () => {
    if (!nav) return;
    ["position", "top", "right", "left", "opacity", "visibility", "pointer-events", "transform"].forEach(
      (prop) => nav.style.removeProperty(prop)
    );
  };

  const restoreNavInHeader = () => {
    if (!nav || !header) return;
    const center = header.querySelector(".header-center");
    const inner = header.querySelector(".header-inner");
    const cta = header.querySelector(".header-cta");
    if (center) {
      if (nav.parentElement !== center) center.appendChild(nav);
    } else if (inner) {
      if (cta) inner.insertBefore(nav, cta);
      else if (nav.parentElement !== inner) inner.appendChild(nav);
    } else if (nav.parentElement !== header) {
      header.appendChild(nav);
    }
    if (backdrop && backdrop.parentElement !== header) {
      header.appendChild(backdrop);
    }
  };

  const placeNavPanel = () => {
    if (!nav || !toggle) return;
    if (!isMobileNav()) {
      restoreNavInHeader();
      clearNavPlacement();
      return;
    }
    // Keep panel out of sticky header so it never clips on mobile
    if (nav.parentElement !== document.body) document.body.appendChild(nav);
    if (backdrop && backdrop.parentElement !== document.body) {
      document.body.insertBefore(backdrop, nav);
    }
    const rect = toggle.getBoundingClientRect();
    const gap = 10;
    const gutter = 16;
    const top = Math.max(8, Math.round(rect.bottom + gap));
    const right = Math.round(Math.max(gutter, window.innerWidth - rect.right));
    nav.style.setProperty("position", "fixed", "important");
    nav.style.setProperty("top", `${top}px`, "important");
    nav.style.setProperty("right", `${right}px`, "important");
    nav.style.setProperty("left", "auto", "important");
  };

  let lockedScrollY = 0;

  const lockPageScroll = () => {
    lockedScrollY = window.scrollY || window.pageYOffset || 0;
    document.documentElement.classList.add("nav-open");
    document.body.classList.add("nav-open");
    document.body.style.position = "fixed";
    document.body.style.top = `-${lockedScrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";
  };

  const unlockPageScroll = () => {
    document.documentElement.classList.remove("nav-open");
    document.body.classList.remove("nav-open");
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.width = "";
    document.body.style.overflow = "";
    window.scrollTo(0, lockedScrollY);
  };

  const setNavOpen = (open) => {
    if (!nav || !toggle) return;
    if (open) placeNavPanel();
    nav.classList.toggle("is-open", open);
    backdrop?.classList.toggle("is-open", open);
    if (backdrop) backdrop.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));

    if (isMobileNav()) {
      if (open) {
        lockPageScroll();
        placeNavPanel();
        nav.style.setProperty("opacity", "1", "important");
        nav.style.setProperty("visibility", "visible", "important");
        nav.style.setProperty("pointer-events", "auto", "important");
        nav.style.setProperty("transform", "none", "important");
        nav.getAnimations?.().forEach((a) => a.finish());
      } else {
        unlockPageScroll();
        nav.style.removeProperty("opacity");
        nav.style.removeProperty("visibility");
        nav.style.removeProperty("pointer-events");
        nav.style.removeProperty("transform");
        restoreNavInHeader();
      }
    } else {
      unlockPageScroll();
      restoreNavInHeader();
      clearNavPlacement();
    }
  };

  // Desktop starts clean; never leave mobile inline styles on wide screens
  if (!isMobileNav()) {
    restoreNavInHeader();
    clearNavPlacement();
  }

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      setNavOpen(!nav.classList.contains("is-open"));
    });

    backdrop?.addEventListener("click", () => setNavOpen(false));

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setNavOpen(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setNavOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (!isMobileNav()) {
        setNavOpen(false);
        clearNavPlacement();
        return;
      }
      if (nav.classList.contains("is-open")) placeNavPanel();
    });
    let lastTop = "";
    let lastRight = "";
    window.addEventListener(
      "scroll",
      () => {
        if (!nav.classList.contains("is-open") || !isMobileNav()) return;
        const rect = toggle.getBoundingClientRect();
        const top = `${Math.max(8, Math.round(rect.bottom + 10))}px`;
        const right = `${Math.round(Math.max(16, window.innerWidth - rect.right))}px`;
        if (top === lastTop && right === lastRight) return;
        lastTop = top;
        lastRight = right;
        nav.style.setProperty("top", top, "important");
        nav.style.setProperty("right", right, "important");
      },
      { passive: true }
    );
  }

  // Sticky header shadow on scroll
  const onScroll = () => {
    if (!header) return;
    header.style.boxShadow =
      window.scrollY > 8 ? "0 8px 24px rgba(8, 50, 50, 0.08)" : "none";
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Reveal on scroll
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // Excerpt modal
  const openModal = () => {
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  };

  excerptLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      openModal();
    });
  });

  modal?.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", (e) => {
      const href = el.getAttribute("href") || "";
      if (href.includes("#order")) {
        closeModal();
        return;
      }
      e.preventDefault();
      closeModal();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeModal();
  });

  // Newsletter
  const form = document.querySelector(".newsletter-form");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = form.querySelector("input");
    const btn = form.querySelector("button");
    if (!input?.value) return;
    const original = btn.textContent;
    btn.textContent = "Signed Up";
    btn.disabled = true;
    input.value = "";
    setTimeout(() => {
      btn.textContent = original;
      btn.disabled = false;
    }, 2200);
  });

  // Contact form
  const contactForm = document.querySelector(".contact-form");
  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('button[type="submit"]');
    const original = btn.textContent;
    btn.textContent = "Message Sent";
    btn.disabled = true;
    contactForm.reset();
    setTimeout(() => {
      btn.textContent = original;
      btn.disabled = false;
    }, 2200);
  });
})();
