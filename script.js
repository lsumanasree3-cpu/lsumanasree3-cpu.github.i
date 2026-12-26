/* ==========================================================================
   L Sumana Sree — Portfolio JavaScript (Vanilla JS, no frameworks)
   Features:
   - Single config object (PORTFOLIO_DATA) so blank details stay hidden
   - Dark / Light theme toggle persisted in localStorage
   - Sticky header shadow, mobile menu drawer, active link tracking
   - Profile image load check with initials fallback
   - Scroll-triggered reveal animations honoring prefers-reduced-motion
   - Copy-to-clipboard email helper and graceful missing-resume handling
   - Contact form validation opening visitor's email app via mailto:
   - Back-to-top button
   ========================================================================== */

/**
 * Editable portfolio data.
 * Leave any optional value as an empty string ("") or empty array ([]) to keep it hidden.
 * No invented details or placeholder text will be rendered on the page.
 */
const PORTFOLIO_DATA = {
  email: "lsumanasree3@gmail.com",

  education: {
    college: "", // e.g., "ABC Institute of Technology"
    graduationYear: "", // e.g., "2027"
  },

  projects: [
    {
      number: "01",
      title: "AI-Powered Notes Generator",
      description:
        "A Python application powered by the Gemini API designed to transform input content into structured, easy-to-review study notes.",
      tech: ["Python", "Gemini API"],
      repoUrl: "", // Add your GitHub repo URL here to display the repository link
      visualClass: "project-visual-notes",
      visualType: "notes",
    },
    {
      number: "02",
      title: "AI-Based Resume and Job Matching System",
      description:
        "A backend-driven system built with Python, FastAPI, SQLAlchemy, and REST APIs to support matching resumes with job descriptions and managing structured data.",
      tech: ["Python", "FastAPI", "SQLAlchemy", "REST APIs"],
      repoUrl: "", // Add your GitHub repo URL here to display the repository link
      visualClass: "project-visual-resume",
      visualType: "resume",
    },
  ],

  /**
   * Add internship objects when ready. Section stays hidden while empty.
   * Example:
   * {
   *   role: "Python Developer Intern",
   *   company: "Company Name",
   *   dates: "May 2025 – Jul 2025",
   *   summary: "What you built, collaborated on, and learned."
   * }
   */
  internships: [],

  /**
   * Add certification objects when ready. Section stays hidden while empty.
   * Example:
   * {
   *   title: "Certificate Title",
   *   issuer: "Issuing Organization",
   *   year: "2025",
   *   link: "https://..."
   * }
   */
  certifications: [],
};

const THEME_STORAGE_KEY = "sumana-portfolio-theme";

/* ---------- Helper: Escape HTML for safe rendering ---------- */
function escapeHTML(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/* ---------- Helper: Validate external HTTP(S) URLs ---------- */
function isSafeUrl(url) {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/* ---------- Helper: Subtle Toast Notification ---------- */
let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.hidden = false;

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3600);
}

/* ---------- 1. Render Optional Details & Projects ---------- */
function renderDynamicContent() {
  // Education optional fields (hide when blank)
  const eduCollegeEl = document.getElementById("edu-college");
  const eduYearEl = document.getElementById("edu-year");
  const college = PORTFOLIO_DATA.education.college.trim();
  const gradYear = PORTFOLIO_DATA.education.graduationYear.trim();

  if (eduCollegeEl && college) {
    eduCollegeEl.textContent = college;
    eduCollegeEl.hidden = false;
  }
  if (eduYearEl && gradYear) {
    eduYearEl.textContent = `Class of ${gradYear}`;
    eduYearEl.hidden = false;
  }

  // Projects grid (repo link shown only when a valid URL is provided)
  const projectsGrid = document.getElementById("projects-grid");
  if (projectsGrid && PORTFOLIO_DATA.projects.length > 0) {
    projectsGrid.innerHTML = PORTFOLIO_DATA.projects
      .map((project, idx) => {
        const delayClass = idx % 2 === 1 ? " reveal-delay-1" : "";
        const visualMarkup =
          project.visualType === "resume"
            ? `<div class="visual-nodes">
                 <span class="node node-a"></span>
                 <span class="node node-b"></span>
                 <span class="node-connector"></span>
               </div>`
            : `<div class="visual-card-mock">
                 <span class="mock-line mock-line-short"></span>
                 <span class="mock-line"></span>
                 <span class="mock-line mock-line-med"></span>
                 <span class="mock-line mock-line-short"></span>
               </div>`;

        const techTags = project.tech
          .map((item) => `<li class="tag tag-subtle">${escapeHTML(item)}</li>`)
          .join("");

        const repoMarkup = isSafeUrl(project.repoUrl)
          ? `<div class="project-footer">
               <a
                 href="${escapeHTML(project.repoUrl.trim())}"
                 target="_blank"
                 rel="noopener noreferrer"
                 class="project-link"
               >
                 <span>View on GitHub</span>
                 <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                   <path d="M7 17 17 7"></path>
                   <path d="M7 7h10v10"></path>
                 </svg>
               </a>
             </div>`
          : "";

        return `
          <article class="project-card glass-card reveal${delayClass}">
            <div class="project-visual ${escapeHTML(project.visualClass)}" aria-hidden="true">
              <div class="visual-grid"></div>
              ${visualMarkup}
              <span class="project-number">${escapeHTML(project.number)}</span>
            </div>
            <div class="project-body">
              <h3 class="project-title">${escapeHTML(project.title)}</h3>
              <p class="project-description">${escapeHTML(project.description)}</p>
              <ul class="tag-list tag-list-compact" aria-label="Technologies used">
                ${techTags}
              </ul>
              ${repoMarkup}
            </div>
          </article>
        `;
      })
      .join("");
  }

  // Internship section (auto-hidden when empty)
  const internshipSection = document.getElementById("internship");
  const internshipNav = document.querySelector('[data-nav-for="internship"]');
  const internshipList = document.getElementById("internship-list");
  const validInternships = PORTFOLIO_DATA.internships.filter(
    (item) => item && (item.role?.trim() || item.company?.trim())
  );

  if (internshipSection && internshipList && validInternships.length > 0) {
    internshipList.innerHTML = validInternships
      .map(
        (item) => `
          <article class="timeline-item glass-card reveal">
            <div class="timeline-head">
              <h3 class="timeline-role">${escapeHTML(item.role || "Internship")}</h3>
              ${item.dates?.trim() ? `<span class="timeline-dates">${escapeHTML(item.dates.trim())}</span>` : ""}
            </div>
            ${item.company?.trim() ? `<p class="timeline-company">${escapeHTML(item.company.trim())}</p>` : ""}
            ${item.summary?.trim() ? `<p class="timeline-summary">${escapeHTML(item.summary.trim())}</p>` : ""}
          </article>
        `
      )
      .join("");

    internshipSection.hidden = false;
    if (internshipNav) internshipNav.hidden = false;
  }

  // Certifications section (auto-hidden when empty)
  const certSection = document.getElementById("certifications");
  const certNav = document.querySelector('[data-nav-for="certifications"]');
  const certList = document.getElementById("certifications-list");
  const validCerts = PORTFOLIO_DATA.certifications.filter(
    (item) => item && item.title?.trim()
  );

  if (certSection && certList && validCerts.length > 0) {
    certList.innerHTML = validCerts
      .map(
        (cert) => `
          <article class="cert-card glass-card reveal">
            <div class="cert-meta">
              <span>${escapeHTML(cert.issuer?.trim() || "Certification")}</span>
              ${cert.year?.trim() ? `<span>${escapeHTML(cert.year.trim())}</span>` : ""}
            </div>
            <h3 class="cert-title">${escapeHTML(cert.title.trim())}</h3>
            ${
              isSafeUrl(cert.link)
                ? `<a href="${escapeHTML(cert.link.trim())}" target="_blank" rel="noopener noreferrer" class="cert-link">
                     <span>View Certificate</span>
                     <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                       <path d="M7 17 17 7"></path>
                       <path d="M7 7h10v10"></path>
                     </svg>
                   </a>`
                : ""
            }
          </article>
        `
      )
      .join("");

    certSection.hidden = false;
    if (certNav) certNav.hidden = false;
  }

  // Dynamically number visible sections after About (01), Skills (02), Projects (03), Education (04)
  let nextIndex = 5;
  ["internship", "certifications", "contact"].forEach((id) => {
    const sectionEl = document.getElementById(id);
    const indexEl = document.querySelector(`[data-index-for="${id}"]`);
    if (sectionEl && !sectionEl.hidden && indexEl) {
      indexEl.textContent = String(nextIndex).padStart(2, "0");
      nextIndex += 1;
    }
  });
}

/* ---------- 2. Theme Toggle with Persistence ---------- */
function initThemeToggle() {
  const toggleBtn = document.getElementById("theme-toggle");
  const metaTheme = document.getElementById("theme-color-meta");
  const root = document.documentElement;

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "light" ? "#f6f1ea" : "#0e0c0b");
    }
    if (toggleBtn) {
      const isLight = theme === "light";
      toggleBtn.setAttribute("aria-pressed", String(isLight));
      toggleBtn.setAttribute(
        "aria-label",
        isLight ? "Switch to dark mode" : "Switch to light mode"
      );
    }
  }

  const currentTheme = root.getAttribute("data-theme") === "light" ? "light" : "dark";
  applyTheme(currentTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const nextTheme = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(nextTheme);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch {
        /* Ignore storage errors */
      }
    });
  }
}

/* ---------- 3. Sticky Header, Mobile Menu & Active Nav ---------- */
function initNavigation() {
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("site-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  function setMenuOpen(isOpen) {
    if (!menuToggle || !nav) return;
    nav.classList.toggle("is-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.contains("is-open");
      setMenuOpen(!isOpen);
    });

    // Close menu when a nav link is clicked
    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    // Close menu when pressing Escape or clicking outside
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        nav.classList.contains("is-open") &&
        !nav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  // Sticky header scroll state + Back-to-top visibility
  const backToTopBtn = document.getElementById("back-to-top");
  function handleScrollState() {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (backToTopBtn) backToTopBtn.classList.toggle("is-visible", y > 420);
  }
  handleScrollState();
  window.addEventListener("scroll", handleScrollState, { passive: true });

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  // Active section highlighting using IntersectionObserver
  const sections = Array.from(document.querySelectorAll("main section[id]:not([hidden])"));
  if ("IntersectionObserver" in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              const isMatch = link.getAttribute("href") === `#${id}`;
              link.classList.toggle("is-active", isMatch);
              if (isMatch) {
                link.setAttribute("aria-current", "page");
              } else {
                link.removeAttribute("aria-current");
              }
            });
          }
        });
      },
      { rootMargin: "-38% 0px -52% 0px", threshold: 0 }
    );

    sections.forEach((sec) => sectionObserver.observe(sec));
  }
}

/* ---------- 4. Profile Photo Fallback (assets/profile.jpg -> Initials) ---------- */
function initProfilePhotoFallback() {
  const img = document.getElementById("portrait-img");
  if (!img) return;

  function showImage() {
    img.classList.add("is-loaded");
    img.hidden = false;
  }

  function showFallback() {
    img.classList.remove("is-loaded");
    img.hidden = true;
  }

  img.addEventListener("load", showImage);
  img.addEventListener("error", showFallback);

  // Handle cached or already-failed image state
  if (img.complete) {
    if (img.naturalWidth > 0) {
      showImage();
    } else {
      showFallback();
    }
  }
}

/* ---------- 5. Resume Download Check ---------- */
function initResumeButton() {
  const resumeBtn = document.getElementById("resume-download-btn");
  if (!resumeBtn) return;

  resumeBtn.addEventListener("click", async (event) => {
    // Only pre-check on HTTP/HTTPS servers (skip on file:// where fetch is blocked)
    if (!window.location.protocol.startsWith("http")) return;

    event.preventDefault();
    const url = resumeBtn.getAttribute("href");
    const filename = resumeBtn.getAttribute("download") || "L-Sumana-Sree-Resume.pdf";

    try {
      const response = await fetch(url, { method: "HEAD" });
      if (!response.ok) {
        showToast("Resume not uploaded yet. Add your PDF at assets/resume.pdf.");
        return;
      }
      // File exists: trigger browser download
      const tempLink = document.createElement("a");
      tempLink.href = url;
      tempLink.download = filename;
      document.body.appendChild(tempLink);
      tempLink.click();
      tempLink.remove();
    } catch {
      // Fallback to native link behavior if HEAD check is blocked
      window.location.href = url;
    }
  });
}

/* ---------- 6. Scroll-Triggered Reveal Animations ---------- */
function initScrollReveals() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!revealItems.length) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

/* ---------- 7. Copy Email Button ---------- */
function initCopyEmail() {
  const copyBtn = document.getElementById("copy-email-btn");
  if (!copyBtn) return;

  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.getAttribute("data-copy") || PORTFOLIO_DATA.email;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        const tempInput = document.createElement("textarea");
        tempInput.value = email;
        tempInput.setAttribute("readonly", "");
        tempInput.style.position = "absolute";
        tempInput.style.left = "-9999px";
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        tempInput.remove();
      }
      showToast(`Email copied: ${email}`);
    } catch {
      showToast(`Copy failed. Please email ${email}`);
    }
  });
}

/* ---------- 8. Contact Form Validation & mailto: Launch ---------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");
  if (!form) return;

  const fields = {
    name: {
      input: document.getElementById("sender-name"),
      error: document.getElementById("error-name"),
      validate(val) {
        if (!val) return "Please enter your name.";
        if (val.length < 2) return "Name must be at least 2 characters.";
        return "";
      },
    },
    email: {
      input: document.getElementById("sender-email"),
      error: document.getElementById("error-email"),
      validate(val) {
        if (!val) return "Please enter your email address.";
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRegex.test(val)) return "Please enter a valid email address.";
        return "";
      },
    },
    subject: {
      input: document.getElementById("message-subject"),
      error: document.getElementById("error-subject"),
      validate(val) {
        if (!val) return "Please add a subject.";
        if (val.length < 3) return "Subject must be at least 3 characters.";
        return "";
      },
    },
    message: {
      input: document.getElementById("message-body"),
      error: document.getElementById("error-message"),
      validate(val) {
        if (!val) return "Please write your message.";
        if (val.length < 10) return "Message should be at least 10 characters.";
        return "";
      },
    },
  };

  function validateField(key) {
    const field = fields[key];
    if (!field || !field.input || !field.error) return true;
    const message = field.validate(field.input.value.trim());
    field.error.textContent = message;
    field.input.setAttribute("aria-invalid", message ? "true" : "false");
    return !message;
  }

  // Live feedback once a field has been edited
  Object.keys(fields).forEach((key) => {
    const input = fields[key].input;
    if (!input) return;
    input.addEventListener("blur", () => validateField(key));
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") {
        validateField(key);
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (statusEl) statusEl.hidden = true;

    let firstInvalid = null;
    let isValid = true;

    Object.keys(fields).forEach((key) => {
      const ok = validateField(key);
      if (!ok) {
        isValid = false;
        if (!firstInvalid && fields[key].input) {
          firstInvalid = fields[key].input;
        }
      }
    });

    if (!isValid) {
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const name = fields.name.input.value.trim();
    const email = fields.email.input.value.trim();
    const subject = fields.subject.input.value.trim();
    const body = fields.message.input.value.trim();

    const formattedBody = [
      `Hi Sumana,`,
      "",
      body,
      "",
      `—`,
      `Name: ${name}`,
      `Email: ${email}`,
    ].join("\n");

    const mailtoUrl =
      `mailto:${PORTFOLIO_DATA.email}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(formattedBody)}`;

    // Open the visitor's default email app
    window.location.href = mailtoUrl;

    if (statusEl) {
      statusEl.innerHTML =
        `Your email app should open with the message filled in. ` +
        `If nothing happened, <a href="${escapeHTML(mailtoUrl)}">click here to launch it</a>.`;
      statusEl.hidden = false;
    }
  });
}

/* ---------- 9. Footer Year ---------- */
function initFooterYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/* ---------- Initialize Everything on DOM Ready ---------- */
document.addEventListener("DOMContentLoaded", () => {
  renderDynamicContent();
  initThemeToggle();
  initNavigation();
  initProfilePhotoFallback();
  initResumeButton();
  initScrollReveals();
  initCopyEmail();
  initContactForm();
  initFooterYear();
});
