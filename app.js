/**
 * Jubilee Club — Interactive SPA & Payment Hub Controller
 */

(function () {
  "use strict";

  const CFG = window.JUBILEE_CONFIG;
  if (!CFG) {
    console.error("Jubilee Club configuration (config.js) not found.");
    return;
  }

  const VALID_SECTIONS = ["home", "about", "committee", "events", "links", "payments"];

  const state = {
    activeSection: "home",
    paymentPurpose: "membership", // membership | event | contribution
    paymentRail: "zelle",         // zelle | stripe | other
    memberCount: 1,
    selectedEventId: CFG.events[0]?.id || "kalipujo-diwali",
    contribAmount: 50,
    coverFees: false,
    lastReceipt: null,
    activeModalEventId: null,
    committeeData: [],
    committeeFilter: "all",
    committeeLoaded: false,
    committeeError: "",
    faqData: [],
    faqLoaded: false,
    faqError: "",
    reelData: [],
    trendingData: [],
    trendingFilter: "all"
  };

  /* -------------------- Utilities -------------------- */
  function $(selector, scope = document) {
    return scope.querySelector(selector);
  }

  function $$(selector, scope = document) {
    return Array.from(scope.querySelectorAll(selector));
  }

  function formatUSD(amount) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(Number(amount) || 0);
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function safeHost(url) {
    if (url.startsWith("mailto:")) return url.replace("mailto:", "");
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  }

  let toastTimer;
  function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3000);
  }

  async function copyText(text, successMsg = "Copied to clipboard!") {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
        showToast(successMsg);
      } catch {
        showToast("Please copy manually: " + text);
      }
      textarea.remove();
    }
  }

  /* -------------------- Navigation / Tabs -------------------- */
  function navigateTo(section, options = {}) {
    const target = VALID_SECTIONS.includes(section) ? section : "home";
    state.activeSection = target;

    $$(".page-section").forEach((el) => {
      el.classList.toggle("active", el.dataset.section === target);
    });

    $$("[data-nav]").forEach((el) => {
      if (el.classList.contains("nav-link") || el.classList.contains("mobile-nav-link")) {
        const isActive = el.dataset.nav === target;
        el.classList.toggle("active", isActive);
        if (isActive) {
          el.setAttribute("aria-current", "page");
        } else {
          el.removeAttribute("aria-current");
        }
      }
    });

    if (options.presetPurpose) {
      setPaymentPurpose(options.presetPurpose);
    }
    if (options.eventId) {
      state.selectedEventId = options.eventId;
      const eventSelect = $("#event-select");
      if (eventSelect) eventSelect.value = options.eventId;
      setPaymentPurpose("event");
    }

    if (window.location.hash !== `#${target}`) {
      history.replaceState(null, "", `#${target}`);
    }

    // Close mobile menu
    closeMobileDrawer();

    // Re-sync dynamic flat files when visiting their tabs
    if (target === "committee") loadCommitteeFromCSV();
    if (target === "about") loadFaqsFromTxt();
    if (target === "links") loadTrendingFromCSV();

    if (options.scrollContact) {
      setTimeout(() => {
        $("#contact-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function closeMobileDrawer() {
    const drawer = $("#mobile-drawer");
    const btn = $("#mobile-menu-btn");
    if (drawer && btn) {
      drawer.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    }
  }

  function initNavigation() {
    document.addEventListener("click", (e) => {
      const copyBtn = e.target.closest("[data-copy]");
      if (copyBtn) {
        const val = copyBtn.dataset.copy;
        copyText(val, `Copied: ${val}`);
        return;
      }

      const navEl = e.target.closest("[data-nav]");
      if (navEl) {
        e.preventDefault();
        navigateTo(navEl.dataset.nav, {
          presetPurpose: navEl.dataset.presetPurpose || null,
          scrollContact: navEl.dataset.scrollContact === "true"
        });
        return;
      }

      if (e.target.closest("[data-close-modal]") || e.target.classList.contains("modal-backdrop")) {
        closeAllModals();
      }
    });

    // Mobile drawer toggle
    const menuBtn = $("#mobile-menu-btn");
    const drawer = $("#mobile-drawer");
    menuBtn?.addEventListener("click", () => {
      const expanded = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!expanded));
      drawer.hidden = expanded;
    });

    // Sticky header elevation
    const header = $("#site-header");
    window.addEventListener("scroll", () => {
      header?.classList.toggle("scrolled", window.scrollY > 12);
    }, { passive: true });

    // Hash routing
    window.addEventListener("hashchange", () => {
      const hash = window.location.hash.replace("#", "").toLowerCase();
      if (VALID_SECTIONS.includes(hash) && hash !== state.activeSection) {
        navigateTo(hash);
      }
    });

    // Escape closes modals
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllModals();
        closeMobileDrawer();
      }
    });

    // Set initial route
    const initial = window.location.hash.replace("#", "").toLowerCase();
    navigateTo(VALID_SECTIONS.includes(initial) ? initial : "home");
  }

  /* -------------------- Render: Artistic Home Movie Reel -------------------- */
  function renderHeroReelFrames(photos) {
    const track = $("#film-reel-track");
    if (!track || !Array.isArray(photos) || photos.length === 0) return;

    const buildFrames = (isClone) =>
      photos
        .map(
          (photo, idx) => `
          <figure class="film-frame"${isClone ? ' aria-hidden="true"' : ` tabindex="0" role="button" data-reel-idx="${idx}" aria-label="Enlarge photo: ${escapeHTML(photo.caption)}"`}>
            <div class="film-frame-photo">
              <img src="${escapeHTML(photo.src)}" alt="${escapeHTML(photo.caption)}" loading="eager" />
            </div>
            <figcaption class="film-frame-meta">
              <span class="film-frame-num">JC·${escapeHTML(photo.frame || String(idx + 1).padStart(2, "0"))}</span>
              <span class="film-frame-cap">${escapeHTML(photo.caption)}</span>
            </figcaption>
          </figure>`
        )
        .join("");

    // Render twice for a seamless infinite vertical/horizontal marquee loop
    track.innerHTML = buildFrames(false) + buildFrames(true);
  }

  async function loadReelFromCSV() {
    const csvPath = CFG.dataSources?.reelCsv || "data/reel.csv";
    try {
      const res = await fetch(`${csvPath}?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const parsed = parseCSV(text)
        .filter((row) => row.src)
        .map((row, idx) => ({
          src: row.src,
          caption: row.caption || "Jubilee Club Moment",
          frame: row.frame || String(idx + 1).padStart(2, "0")
        }));
      if (parsed.length > 0) {
        state.reelData = parsed;
        renderHeroReelFrames(parsed);
      }
    } catch (err) {
      console.info("Could not load reel CSV:", err.message);
    }
  }

  function renderHeroReel() {
    const track = $("#film-reel-track");
    const viewport = $("#film-reel-viewport");
    const toggleBtn = $("#reel-toggle-btn");
    if (!track || !viewport) return;

    const openLightbox = (idx) => {
      const item = state.reelData[idx];
      if (!item) return;
      const box = $("#reel-lightbox");
      $("#reel-lightbox-img").src = item.src;
      $("#reel-lightbox-img").alt = item.caption;
      $("#reel-lightbox-frame").textContent = `REEL FRAME ${item.frame || String(idx + 1).padStart(2, "0")}`;
      $("#reel-lightbox-caption").textContent = item.caption;
      box.hidden = false;
      document.body.style.overflow = "hidden";
    };

    track.addEventListener("click", (e) => {
      const fig = e.target.closest("[data-reel-idx]");
      if (fig) openLightbox(Number(fig.dataset.reelIdx));
    });
    track.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const fig = e.target.closest("[data-reel-idx]");
        if (fig) {
          e.preventDefault();
          openLightbox(Number(fig.dataset.reelIdx));
        }
      }
    });

    // Hybrid seamless auto-scroll + manual touch/wheel scrolling
    // Use a float accumulator so sub-pixel increments (< 1px/frame) never floor to 0 on mobile browsers
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let userPaused = false;
    let hoverPaused = false;
    let touchPaused = false;
    let resumeTimer = null;
    let lastTime = performance.now();
    let scrollPos = 0;
    const speedPxPerSec = 38;

    const isHorizontal = () => window.matchMedia("(max-width: 980px)").matches;

    const step = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (!reducedMotion && !userPaused && !hoverPaused && !touchPaused && state.reelData.length > 0) {
        if (isHorizontal()) {
          const half = track.scrollWidth / 2;
          if (half > 0) {
            scrollPos += speedPxPerSec * dt;
            if (scrollPos >= half) scrollPos -= half;
            viewport.scrollLeft = scrollPos;
          }
        } else {
          const half = track.scrollHeight / 2;
          if (half > 0) {
            scrollPos += speedPxPerSec * dt;
            if (scrollPos >= half) scrollPos -= half;
            viewport.scrollTop = scrollPos;
          }
        }
      }
      requestAnimationFrame(step);
    };

    requestAnimationFrame(step);

    // Pause on hover (desktop)
    viewport.addEventListener("mouseenter", () => { hoverPaused = true; });
    viewport.addEventListener("mouseleave", () => { hoverPaused = false; });

    // Pause while touching/swiping (mobile), resume smoothly after 2s from user's new position
    const pauseForTouch = () => {
      touchPaused = true;
      clearTimeout(resumeTimer);
    };
    const resumeAfterTouch = () => {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        scrollPos = isHorizontal() ? viewport.scrollLeft : viewport.scrollTop;
        touchPaused = false;
      }, 2000);
    };
    viewport.addEventListener("touchstart", pauseForTouch, { passive: true });
    viewport.addEventListener("touchend", resumeAfterTouch, { passive: true });
    viewport.addEventListener("touchcancel", resumeAfterTouch, { passive: true });
    viewport.addEventListener("pointerdown", pauseForTouch, { passive: true });
    viewport.addEventListener("pointerup", resumeAfterTouch, { passive: true });
    viewport.addEventListener("wheel", () => {
      pauseForTouch();
      resumeAfterTouch();
    }, { passive: true });

    // Manual Play/Pause button
    toggleBtn?.addEventListener("click", () => {
      userPaused = !userPaused;
      viewport.classList.toggle("is-paused", userPaused);
      toggleBtn.setAttribute("aria-pressed", String(userPaused));
      toggleBtn.setAttribute("aria-label", userPaused ? "Play photo reel" : "Pause photo reel");
      toggleBtn.textContent = userPaused ? "▶" : "⏸";
    });
  }

  /* -------------------- Render: Home Signature Events -------------------- */
  function renderHomeSignatures() {
    const grid = $("#home-signature-grid");
    if (!grid) return;
    const signatureIds = ["saraswati-pujo-2027", "poila-baisakh", "club-picnic", "kalipujo-diwali"];
    const items = signatureIds
      .map((id) => CFG.events.find((evt) => evt.id === id))
      .filter(Boolean);

    grid.innerHTML = items
      .map(
        (evt) => `
        <article class="sig-card" tabindex="0" role="button" data-open-event="${escapeHTML(evt.id)}" aria-label="View details for ${escapeHTML(evt.title)}">
          <div class="sig-img-wrap">
            <img src="${escapeHTML(evt.image)}" alt="${escapeHTML(evt.imageAlt)}" loading="lazy" />
            <span class="sig-badge">${escapeHTML(evt.badge)}</span>
          </div>
          <div class="sig-body">
            <span class="sig-season">${escapeHTML(evt.season)}</span>
            <h3>${escapeHTML(evt.title)}</h3>
            <div class="sig-bn">${escapeHTML(evt.bengaliSubtitle)}</div>
            <p>${escapeHTML(evt.summary)}</p>
            <span class="card-link">Details &amp; RSVP →</span>
          </div>
        </article>`
      )
      .join("");

    grid.addEventListener("click", (e) => {
      const card = e.target.closest("[data-open-event]");
      if (card) openEventModal(card.dataset.openEvent);
    });
    grid.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const card = e.target.closest("[data-open-event]");
        if (card) {
          e.preventDefault();
          openEventModal(card.dataset.openEvent);
        }
      }
    });
  }

  /* -------------------- Render: FAQ & Contact -------------------- */
  /* -------------------- Data File Parsers (CSV & TXT) -------------------- */
  function parseCSV(text) {
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;
    const src = String(text || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");

    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (inQuotes) {
        if (ch === '"') {
          if (src[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field.trim());
        field = "";
      } else if (ch === "\n") {
        row.push(field.trim());
        field = "";
        if (row.some((cell) => cell !== "")) rows.push(row);
        row = [];
      } else {
        field += ch;
      }
    }
    row.push(field.trim());
    if (row.some((cell) => cell !== "")) rows.push(row);

    if (rows.length < 2) return [];
    const headers = rows[0].map((h) => h.toLowerCase().trim());
    return rows.slice(1).map((cols) => {
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = cols[idx] !== undefined ? cols[idx].trim() : "";
      });
      return obj;
    });
  }

  function parseFaqTxt(text) {
    const src = String(text || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const items = [];
    let currentQ = "";
    let currentA = "";
    let mode = "";

    const flush = () => {
      if (currentQ.trim() && currentA.trim()) {
        items.push({ q: currentQ.trim(), a: currentA.trim() });
      }
      currentQ = "";
      currentA = "";
      mode = "";
    };

    src.split("\n").forEach((rawLine) => {
      const line = rawLine.trim();
      if (!line || line === "---") {
        if (currentQ && currentA) flush();
        return;
      }
      if (/^Q:\s*/i.test(line)) {
        if (currentQ && currentA) flush();
        currentQ = line.replace(/^Q:\s*/i, "");
        mode = "q";
      } else if (/^A:\s*/i.test(line)) {
        currentA = line.replace(/^A:\s*/i, "");
        mode = "a";
      } else if (mode === "q") {
        currentQ += " " + line;
      } else if (mode === "a") {
        currentA += " " + line;
      }
    });
    flush();
    return items;
  }

  async function loadCommitteeFromCSV() {
    const csvPath = CFG.dataSources?.committeeCsv || "data/committee.csv";
    try {
      const res = await fetch(`${csvPath}?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const parsed = parseCSV(text)
        .filter((row) => row.name)
        .map((row) => ({
          name: row.name,
          role: row.role || "Committee Member",
          group: row.group || "Committee",
          initials: row.initials || row.name.slice(0, 2),
          photo: row.photo || "",
          accent: row.accent || "crimson",
          focus: row.focus || ""
        }));
      state.committeeData = parsed;
      state.committeeLoaded = true;
      state.committeeError = "";
      renderCommittee(state.committeeFilter);
    } catch (err) {
      state.committeeLoaded = false;
      state.committeeError = `Could not auto-load ${csvPath}. Browsers block reading local CSV files over file:// — serve this folder via HTTP (e.g. VS Code Live Server or GitHub Pages) to load updates automatically.`;
      renderCommittee(state.committeeFilter);
    }
  }

  async function loadFaqsFromTxt() {
    const faqPath = CFG.dataSources?.faqTxt || "data/faq.txt";
    try {
      const res = await fetch(`${faqPath}?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      state.faqData = parseFaqTxt(text);
      state.faqLoaded = true;
      state.faqError = "";
      renderFaqs();
    } catch (err) {
      state.faqLoaded = false;
      state.faqError = `Could not auto-load ${faqPath}. Browsers block reading local TXT files over file:// — serve this folder via HTTP (e.g. VS Code Live Server or GitHub Pages) to load updates automatically.`;
      renderFaqs();
    }
  }

  function renderFaqs() {
    const container = $("#faq-accordion");
    if (!container) return;
    if (!state.faqLoaded && state.faqError) {
      container.innerHTML = `<div class="info-banner"><div class="info-banner-icon" aria-hidden="true">!</div><div><strong>Live FAQ file unavailable over <code>file://</code></strong><p>${escapeHTML(state.faqError)}</p></div></div>`;
      return;
    }
    if (!state.faqData.length) {
      container.innerHTML = `<p class="muted-small">Loading FAQs from <code>${escapeHTML(CFG.dataSources?.faqTxt || "data/faq.txt")}</code>…</p>`;
      return;
    }
    container.innerHTML = state.faqData
      .map(
        (faq, idx) => `
        <details class="faq-item"${idx === 0 ? " open" : ""}>
          <summary>${escapeHTML(faq.q)}</summary>
          <div class="faq-answer">${escapeHTML(faq.a)}</div>
        </details>`
      )
      .join("");
  }

  function initContactForm() {
    const form = $("#contact-form");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#contact-name").value.trim();
      const email = $("#contact-email").value.trim();
      const topic = $("#contact-topic").value;
      const msg = $("#contact-message").value.trim();

      const subject = encodeURIComponent(`[Jubilee Club] ${topic} — ${name}`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${msg}\n\n— Sent from Jubilee Club Website`
      );
      window.location.href = `mailto:${CFG.organization.email}?subject=${subject}&body=${body}`;
      showToast("Opening your email app with message ready to send.");
      form.reset();
    });
  }

  /* -------------------- Render: Committee -------------------- */
  function renderCommittee(filter = "all") {
    const grid = $("#committee-grid");
    if (!grid) return;
    state.committeeFilter = filter;
    if (!state.committeeLoaded && state.committeeError) {
      grid.innerHTML = `<div class="info-banner" style="grid-column: 1 / -1;"><div class="info-banner-icon" aria-hidden="true">!</div><div><strong>Live committee CSV unavailable over <code>file://</code></strong><p>${escapeHTML(state.committeeError)}</p></div></div>`;
      return;
    }
    if (!state.committeeData.length) {
      grid.innerHTML = `<p class="muted-small" style="grid-column: 1 / -1;">Loading committee members from <code>${escapeHTML(CFG.dataSources?.committeeCsv || "data/committee.csv")}</code>…</p>`;
      return;
    }
    const list = filter === "all" ? state.committeeData : state.committeeData.filter((m) => m.group === filter);

    grid.innerHTML = list
      .map((m) => {
        const avatar = m.photo
          ? `<div class="member-avatar ${escapeHTML(m.accent)}">
              <img src="${escapeHTML(m.photo)}" alt="Portrait of ${escapeHTML(m.name)}" loading="lazy" onerror="this.parentElement.classList.add('fallback'); this.remove();" />
              <span class="member-avatar-initials" aria-hidden="true">${escapeHTML(m.initials)}</span>
            </div>`
          : `<div class="monogram ${escapeHTML(m.accent)}" aria-hidden="true">${escapeHTML(m.initials)}</div>`;

        return `
        <article class="member-card">
          ${avatar}
          <span class="member-role-badge">${escapeHTML(m.role)}</span>
          <h3>${escapeHTML(m.name)}</h3>
          <p>${escapeHTML(m.focus)}</p>
        </article>`;
      })
      .join("");
  }

  function initCommitteeFilters() {
    const bar = $("#committee-filters");
    bar?.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-pill");
      if (!btn) return;
      $$(".filter-pill", bar).forEach((p) => {
        p.classList.toggle("active", p === btn);
        p.setAttribute("aria-selected", String(p === btn));
      });
      renderCommittee(btn.dataset.filter);
    });
  }

  /* -------------------- Render: Events & Modal -------------------- */
  function renderEvents(filter = "all") {
    const grid = $("#events-grid");
    if (!grid) return;
    const list = filter === "all" ? CFG.events : CFG.events.filter((evt) => evt.category === filter);

    grid.innerHTML = list
      .map(
        (evt) => `
        <article class="event-card">
          <div class="event-img-wrap">
            <img src="${escapeHTML(evt.image)}" alt="${escapeHTML(evt.imageAlt)}" loading="lazy" />
            <span class="event-tag">${escapeHTML(evt.badge)}</span>
          </div>
          <div class="event-body">
            <div class="event-top-meta">
              <span class="event-cat">${escapeHTML(evt.categoryLabel)} · ${escapeHTML(evt.season)}</span>
              <span class="event-bn">${escapeHTML(evt.bengaliSubtitle)}</span>
            </div>
            <h3>${escapeHTML(evt.title)}</h3>
            <div class="event-meta-list">
              <span><strong>When:</strong> ${escapeHTML(evt.dateDisplay)}</span>
              <span><strong>Where:</strong> ${escapeHTML(evt.venue)}</span>
            </div>
            <p>${escapeHTML(evt.summary)}</p>
            <div class="event-actions">
              <button type="button" class="btn btn-gold btn-sm" data-rsvp-event="${escapeHTML(evt.id)}">RSVP &amp; Pay</button>
              <button type="button" class="btn btn-outline btn-sm" data-open-event="${escapeHTML(evt.id)}">View Details</button>
            </div>
          </div>
        </article>`
      )
      .join("");
  }

  function initEventsInteractions() {
    const bar = $("#event-filters");
    bar?.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-pill");
      if (!btn) return;
      $$(".filter-pill", bar).forEach((p) => {
        p.classList.toggle("active", p === btn);
        p.setAttribute("aria-selected", String(p === btn));
      });
      renderEvents(btn.dataset.filter);
    });

    $("#events-grid")?.addEventListener("click", (e) => {
      const rsvpBtn = e.target.closest("[data-rsvp-event]");
      if (rsvpBtn) {
        navigateTo("payments", { eventId: rsvpBtn.dataset.rsvpEvent });
        return;
      }
      const detailBtn = e.target.closest("[data-open-event]");
      if (detailBtn) {
        openEventModal(detailBtn.dataset.openEvent);
      }
    });

    $("#event-modal-rsvp")?.addEventListener("click", () => {
      const evtId = state.activeModalEventId;
      closeAllModals();
      navigateTo("payments", { eventId: evtId });
    });
  }

  function openEventModal(eventId) {
    const evt = CFG.events.find((x) => x.id === eventId);
    if (!evt) return;
    state.activeModalEventId = eventId;

    const modal = $("#event-modal");
    $("#event-modal-img").src = evt.image;
    $("#event-modal-img").alt = evt.imageAlt;
    $("#event-modal-badge").textContent = evt.badge;
    $("#event-modal-subtitle").textContent = `${evt.categoryLabel} · ${evt.bengaliSubtitle}`;
    $("#event-modal-title").textContent = evt.title;
    $("#event-modal-meta").innerHTML = `<strong>When:</strong> ${escapeHTML(evt.dateDisplay)} &nbsp;·&nbsp; <strong>Where:</strong> ${escapeHTML(evt.venue)}`;
    $("#event-modal-summary").textContent = evt.summary;
    $("#event-modal-highlights").innerHTML = evt.highlights.map((h) => `<li>${escapeHTML(h)}</li>`).join("");
    $("#event-modal-note").textContent = evt.memberNote;

    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeAllModals() {
    $$(".modal-backdrop").forEach((m) => (m.hidden = true));
    document.body.style.overflow = "";
  }

  /* -------------------- Render: Helpful Links -------------------- */
  let linkCategory = "all";
  let linkQuery = "";

  function renderLinks() {
    const grid = $("#links-grid");
    const empty = $("#links-empty");
    if (!grid) return;

    const q = linkQuery.trim().toLowerCase();
    const list = CFG.helpfulLinks.filter((item) => {
      const matchCat = linkCategory === "all" || item.category === linkCategory;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    if (list.length === 0) {
      grid.innerHTML = "";
      empty.hidden = false;
      return;
    }

    empty.hidden = true;
    grid.innerHTML = list
      .map((item) => {
        const isMail = item.url.startsWith("mailto:");
        const attrs = isMail ? "" : ' target="_blank" rel="noopener noreferrer"';
        return `
        <a href="${escapeHTML(item.url)}" class="link-card"${attrs}>
          <div class="link-card-top">
            <span class="link-cat">${escapeHTML(item.category)}</span>
            <span class="link-arrow" aria-hidden="true">${isMail ? "✉" : "↗"}</span>
          </div>
          <h3>${escapeHTML(item.title)}</h3>
          <p>${escapeHTML(item.description)}</p>
          <span class="link-host">${escapeHTML(safeHost(item.url))}</span>
        </a>`;
      })
      .join("");
  }

  function initLinksInteractions() {
    const bar = $("#link-filters");
    bar?.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-pill");
      if (!btn) return;
      linkCategory = btn.dataset.filter;
      $$(".filter-pill", bar).forEach((p) => {
        p.classList.toggle("active", p === btn);
        p.setAttribute("aria-selected", String(p === btn));
      });
      renderLinks();
    });

    const search = $("#links-search");
    search?.addEventListener("input", () => {
      linkQuery = search.value;
      renderLinks();
    });

    $("#links-reset")?.addEventListener("click", () => {
      linkCategory = "all";
      linkQuery = "";
      if (search) search.value = "";
      $$(".filter-pill", bar).forEach((p) => {
        const active = p.dataset.filter === "all";
        p.classList.toggle("active", active);
        p.setAttribute("aria-selected", String(active));
      });
      renderLinks();
    });
  }

  /* -------------------- Render: Trending Ideas Side Panel & Player -------------------- */
  function toYouTubeEmbedUrl(url) {
    try {
      const u = new URL(url);
      if (u.hostname.includes("youtu.be")) {
        const id = u.pathname.replace("/", "");
        if (id) return `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
      }
      if (u.searchParams.has("v")) {
        return `https://www.youtube-nocookie.com/embed/${u.searchParams.get("v")}?rel=0`;
      }
      if (u.searchParams.has("search_query")) {
        const q = encodeURIComponent(u.searchParams.get("search_query"));
        return `https://www.youtube-nocookie.com/embed?listType=search&list=${q}`;
      }
    } catch {
      // Fallback below
    }
    return "about:blank";
  }

  function playTrendingVideo(idx) {
    const item = state.trendingData[idx];
    if (!item) return;
    const iframe = $("#trending-iframe");
    if (iframe) iframe.src = toYouTubeEmbedUrl(item.url);
    const titleEl = $("#trending-np-title");
    if (titleEl) titleEl.textContent = item.title;
    const chanEl = $("#trending-np-channel");
    if (chanEl) chanEl.textContent = `${item.channel || "YouTube"}${item.duration ? " · " + item.duration : ""}`;
    const extEl = $("#trending-np-ext");
    if (extEl) extEl.href = item.url;

    $$(".trending-mini-card").forEach((el) => {
      el.classList.toggle("active", Number(el.dataset.videoIdx) === idx);
    });
  }

  async function loadTrendingFromCSV() {
    const csvPath = CFG.dataSources?.trendingCsv || "data/trending.csv";
    try {
      const res = await fetch(`${csvPath}?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      state.trendingData = parseCSV(text).filter((row) => row.title && row.url);
      renderTrending(state.trendingFilter);
      if (state.trendingData.length > 0 && $("#trending-iframe")?.src === "about:blank") {
        playTrendingVideo(0);
      }
    } catch (err) {
      const container = $("#trending-container");
      if (container) {
        container.innerHTML = `<p class="trending-panel-error">Serve over HTTP (<code>start-server.bat</code> or GitHub Pages) to load <code>${escapeHTML(csvPath)}</code>.</p>`;
      }
    }
  }

  function renderTrending(filter = "all") {
    const container = $("#trending-container");
    if (!container) return;
    state.trendingFilter = filter;
    const indexed = state.trendingData
      .map((row, idx) => ({ row, idx }))
      .filter(({ row }) => filter === "all" || row.category === filter);

    if (!indexed.length) {
      container.innerHTML = `<p class="trending-panel-error">No videos in this category yet.</p>`;
      return;
    }

    container.innerHTML = indexed
      .map(
        ({ row: v, idx }) => `
        <article class="trending-mini-card" tabindex="0" role="button" data-video-idx="${idx}" aria-label="Play ${escapeHTML(v.title)}">
          <div class="trending-meta-top">
            <span class="trending-panel-cat">${escapeHTML(v.category || "Video")}</span>
            <span class="trending-panel-dur">${escapeHTML(v.duration || "")}</span>
          </div>
          <h3>${escapeHTML(v.title)}</h3>
          <p>${escapeHTML(v.summary || "")}</p>
          <div class="trending-mini-footer">
            <span>${escapeHTML(v.channel || "YouTube")}${v.date ? " · " + escapeHTML(v.date) : ""}</span>
            <span class="trending-play-pill">▶ Play</span>
          </div>
        </article>`
      )
      .join("");
  }

  function initTrendingFilters() {
    const bar = $("#trending-filters");
    bar?.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-pill");
      if (!btn) return;
      $$(".filter-pill", bar).forEach((p) => {
        p.classList.toggle("active", p === btn);
        p.setAttribute("aria-selected", String(p === btn));
      });
      renderTrending(btn.dataset.filter);
    });

    const list = $("#trending-container");
    list?.addEventListener("click", (e) => {
      const card = e.target.closest("[data-video-idx]");
      if (card) playTrendingVideo(Number(card.dataset.videoIdx));
    });
    list?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const card = e.target.closest("[data-video-idx]");
        if (card) {
          e.preventDefault();
          playTrendingVideo(Number(card.dataset.videoIdx));
        }
      }
    });
  }

  /* -------------------- Payment Infrastructure -------------------- */
  function populateEventSelect() {
    const select = $("#event-select");
    if (!select) return;
    select.innerHTML = CFG.events
      .map(
        (evt) =>
          `<option value="${escapeHTML(evt.id)}">${escapeHTML(evt.title)} (${escapeHTML(evt.season)})</option>`
      )
      .join("");
    select.value = state.selectedEventId;
  }

  function renderMemberNameInputs() {
    const container = $("#member-names-container");
    if (!container) return;
    const existingValues = $$("input", container).map((i) => i.value);
    let html = "";
    for (let i = 1; i <= state.memberCount; i++) {
      const val = existingValues[i - 1] ? escapeHTML(existingValues[i - 1]) : "";
      html += `
        <label class="field">
          <span>Member ${i} Name</span>
          <input type="text" data-member-name="${i}" placeholder="Full name" value="${val}" />
        </label>`;
    }
    container.innerHTML = html;
  }

  function setPaymentPurpose(purpose) {
    state.paymentPurpose = purpose;
    $$(".purpose-tab").forEach((tab) => {
      const active = tab.dataset.purpose === purpose;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    ["membership", "event", "contribution"].forEach((key) => {
      const panel = $(`#panel-${key}`);
      if (panel) panel.hidden = key !== purpose;
    });
    updatePaymentSummary();
  }

  function setPaymentRail(rail) {
    state.paymentRail = rail;
    $$(".rail-tab").forEach((tab) => {
      const active = tab.dataset.rail === rail;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    ["zelle", "stripe", "other"].forEach((key) => {
      const panel = $(`#rail-${key}`);
      if (panel) panel.hidden = key !== rail;
    });
    updatePaymentSummary();
  }

  function computePaymentDetails() {
    const unitDues = CFG.organization.membershipFeePerMember;
    let title = "";
    let lines = [];
    let baseAmount = 0;
    let memo = "";
    let payerEmail = "";

    if (state.paymentPurpose === "membership") {
      baseAmount = state.memberCount * unitDues;
      const names = $$("[data-member-name]")
        .map((i) => i.value.trim())
        .filter(Boolean);
      title = "Annual Membership Dues";
      lines.push({ label: `${state.memberCount} Member${state.memberCount > 1 ? "s" : ""} × $${unitDues}`, value: formatUSD(baseAmount) });
      if (names.length) {
        lines.push({ label: "Members", value: names.join(", ") });
      }
      memo = `Membership | ${state.memberCount} Member${state.memberCount > 1 ? "s" : ""}${names.length ? " | " + names.join(", ") : ""}`;
      payerEmail = $("#payer-email-membership")?.value.trim() || "";
    } else if (state.paymentPurpose === "event") {
      const evt = CFG.events.find((e) => e.id === state.selectedEventId) || CFG.events[0];
      const adults = Math.max(0, parseInt($("#evt-adults")?.value || "0", 10));
      const kids = Math.max(0, parseInt($("#evt-kids")?.value || "0", 10));
      const veg = Math.max(0, parseInt($("#evt-veg")?.value || "0", 10));
      const attendee = $("#evt-name")?.value.trim() || "";
      const adultTotal = adults * evt.suggestedAdultPrice;
      const kidTotal = kids * evt.suggestedKidPrice;
      baseAmount = adultTotal + kidTotal;

      title = evt.title;
      lines.push({ label: `Adults (${adults} × $${evt.suggestedAdultPrice} est.)`, value: formatUSD(adultTotal) });
      if (kids > 0) {
        lines.push({ label: `Kids (${kids} × $${evt.suggestedKidPrice} est.)`, value: formatUSD(kidTotal) });
      }
      lines.push({ label: "Meal Note", value: `${veg} Veg` });
      memo = `${evt.title} | ${adults}A, ${kids}K | ${veg} Veg${attendee ? " | " + attendee : ""}`;
      payerEmail = $("#evt-email")?.value.trim() || "";
    } else {
      const amt = Math.max(1, parseFloat($("#custom-amount")?.value || String(state.contribAmount)) || 0);
      state.contribAmount = amt;
      const designation = $("#contrib-designation")?.value || "General Club Fund";
      const donor = $("#contrib-name")?.value.trim() || "";
      baseAmount = amt;
      title = "Club Contribution";
      lines.push({ label: designation, value: formatUSD(baseAmount) });
      memo = `Contribution | ${designation}${donor ? " | " + donor : ""}`;
      payerEmail = $("#contrib-email")?.value.trim() || "";
    }

    const pct = CFG.payments.stripe.processingFeePercent / 100;
    const fixed = CFG.payments.stripe.processingFeeFixed;
    // Gross-up calculation so club nets full baseAmount
    const grossedTotal = baseAmount > 0 ? (baseAmount + fixed) / (1 - pct) : 0;
    const feeAmount = Math.max(0, grossedTotal - baseAmount);

    const includeFee = state.paymentRail === "stripe" && state.coverFees;
    const finalTotal = includeFee ? baseAmount + feeAmount : baseAmount;

    if (includeFee) {
      lines.push({ label: "Processing Fee (Optional)", value: formatUSD(feeAmount) });
    }

    return { title, lines, baseAmount, feeAmount, finalTotal, memo, payerEmail, includeFee };
  }

  function getConfiguredStripeLink() {
    const stripe = CFG.payments.stripe;
    if (state.paymentPurpose === "membership") {
      return stripe.membershipLinks[state.memberCount] || "";
    }
    if (state.paymentPurpose === "event") {
      return stripe.eventUrl || "";
    }
    return stripe.donationUrl || "";
  }

  function updatePaymentSummary() {
    const info = computePaymentDetails();

    $("#summary-title").textContent = info.title;
    $("#summary-lines").innerHTML = info.lines
      .map(
        (line) =>
          `<div class="summary-line"><span>${escapeHTML(line.label)}</span><strong>${escapeHTML(line.value)}</strong></div>`
      )
      .join("");
    $("#summary-total").textContent = formatUSD(info.finalTotal);
    $("#summary-memo-text").textContent = info.memo;
    $("#zelle-memo-display").textContent = info.memo;

    // Stripe UI status & button
    $("#fee-estimate-text").textContent = formatUSD(info.feeAmount);
    $("#stripe-btn-total").textContent = formatUSD(info.finalTotal);
    const liveStripeUrl = getConfiguredStripeLink();
    const stripePill = $("#stripe-mode-pill");
    if (liveStripeUrl) {
      stripePill.textContent = "Live Stripe Checkout Connected";
      stripePill.classList.add("live");
    } else {
      stripePill.textContent = "Preview Mode · Connect Live Link in config.js";
      stripePill.classList.remove("live");
    }

    // PayPal & Venmo button labels
    const paypalBtn = $("#paypal-btn");
    if (paypalBtn) {
      paypalBtn.textContent = CFG.payments.paypal.url ? "Open PayPal Checkout ↗" : "Configure in config.js";
    }
    const venmoBtn = $("#venmo-btn");
    if (venmoBtn) {
      venmoBtn.textContent = CFG.payments.venmo.url
        ? `Pay ${CFG.payments.venmo.handle || "via Venmo"} ↗`
        : "Configure in config.js";
    }
  }

  function openReceiptModal(methodLabel, isDemoPreview = false) {
    const info = computePaymentDetails();
    const refId = `JC-${new Date().getFullYear()}-${String(Math.floor(100000 + Math.random() * 900000))}`;
    const timestamp = new Date().toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short"
    });

    state.lastReceipt = { ...info, methodLabel, refId, timestamp, isDemoPreview };

    $("#receipt-mode-label").textContent = isDemoPreview
      ? "Preview Mode · No Card Was Charged"
      : "Payment Confirmation Ready";
    $("#receipt-modal-title").textContent = isDemoPreview
      ? "Demo Checkout Summary"
      : "Thank You for Supporting Jubilee Club!";
    $("#receipt-subtitle").textContent = isDemoPreview
      ? "This is a frontend preview because no live Stripe Payment Link is pasted in config.js yet. Share this summary with the treasurer or switch to Zelle to send a live payment today."
      : "Save or print this summary for your records, and click below to notify the club treasurer by email.";

    const rows = [
      ["Reference ID", refId],
      ["Date", timestamp],
      ["Payment Method", methodLabel],
      ["Purpose", info.title],
      ["Memo / Details", info.memo],
      ["Amount", formatUSD(info.finalTotal)]
    ];
    if (info.payerEmail) rows.push(["Email", info.payerEmail]);

    $("#receipt-details").innerHTML = rows
      .map(
        ([k, v]) =>
          `<div class="receipt-row"><span>${escapeHTML(k)}</span><strong>${escapeHTML(v)}</strong></div>`
      )
      .join("");

    $("#receipt-modal").hidden = false;
    document.body.style.overflow = "hidden";
  }

  function emailTreasurer(receipt) {
    const info = receipt || computePaymentDetails();
    const subject = encodeURIComponent(
      `[Jubilee Club Payment] ${info.title} — ${formatUSD(info.finalTotal)}`
    );
    const body = encodeURIComponent(
      `Hello Jubilee Club Treasurer,\n\n` +
      `Here are the details of my payment / registration:\n\n` +
      `Purpose: ${info.title}\n` +
      `Amount: ${formatUSD(info.finalTotal)}\n` +
      `Method: ${info.methodLabel || (state.paymentRail === "zelle" ? "Zelle" : "Card / Online")}\n` +
      `Memo / Note: ${info.memo}\n` +
      (info.refId ? `Reference ID: ${info.refId}\n` : "") +
      `\nThank you,\n` +
      (info.payerEmail ? info.payerEmail : "Jubilee Club Member")
    );
    window.location.href = `mailto:${CFG.organization.email}?subject=${subject}&body=${body}`;
  }

  function initPayments() {
    populateEventSelect();
    renderMemberNameInputs();

    // Render bank-exported Zelle QR if configured
    if (CFG.payments.zelle.qrImagePath) {
      const slot = $("#zelle-qr-slot");
      if (slot) {
        slot.outerHTML = `<div style="text-align:center;margin:0.9rem 0 1.2rem;"><img src="${escapeHTML(CFG.payments.zelle.qrImagePath)}" alt="Official Jubilee Club Zelle QR code" class="zelle-qr-image" /><div class="muted-small">Scan with your banking app's Zelle scanner</div></div>`;
      }
    }

    // Purpose tab clicks
    $$(".purpose-tab").forEach((tab) => {
      tab.addEventListener("click", () => setPaymentPurpose(tab.dataset.purpose));
    });

    // Rail tab clicks
    $$(".rail-tab").forEach((tab) => {
      tab.addEventListener("click", () => setPaymentRail(tab.dataset.rail));
    });

    // Member stepper
    $("#member-dec")?.addEventListener("click", () => {
      if (state.memberCount > 1) {
        state.memberCount--;
        $("#member-count").value = state.memberCount;
        renderMemberNameInputs();
        updatePaymentSummary();
      }
    });
    $("#member-inc")?.addEventListener("click", () => {
      if (state.memberCount < 10) {
        state.memberCount++;
        $("#member-count").value = state.memberCount;
        renderMemberNameInputs();
        updatePaymentSummary();
      }
    });

    // Preset amount chips
    $$(".amount-chips .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        $$(".amount-chips .chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        const amt = Number(chip.dataset.amount);
        state.contribAmount = amt;
        $("#custom-amount").value = amt;
        updatePaymentSummary();
      });
    });

    $("#custom-amount")?.addEventListener("input", (e) => {
      const val = Number(e.target.value);
      $$(".amount-chips .chip").forEach((c) => {
        c.classList.toggle("active", Number(c.dataset.amount) === val);
      });
      updatePaymentSummary();
    });

    // Live summary updates on any payment input change
    $("#section-payments")?.addEventListener("input", (e) => {
      if (e.target.id === "event-select") {
        state.selectedEventId = e.target.value;
      }
      if (e.target.id === "cover-fees-toggle") {
        state.coverFees = e.target.checked;
      }
      updatePaymentSummary();
    });
    $("#section-payments")?.addEventListener("change", (e) => {
      if (e.target.id === "event-select") {
        state.selectedEventId = e.target.value;
      }
      if (e.target.id === "cover-fees-toggle") {
        state.coverFees = e.target.checked;
      }
      updatePaymentSummary();
    });

    // Zelle actions
    $("#copy-memo-btn")?.addEventListener("click", () => {
      copyText(computePaymentDetails().memo, "Zelle memo copied! Paste it in your banking app.");
    });
    $("#zelle-confirm-btn")?.addEventListener("click", () => {
      openReceiptModal("Zelle (JubileeClubPhila@gmail.com)", false);
    });
    $("#zelle-email-btn")?.addEventListener("click", () => {
      emailTreasurer();
    });

    // Stripe checkout button
    $("#stripe-pay-btn")?.addEventListener("click", () => {
      const liveUrl = getConfiguredStripeLink();
      if (liveUrl) {
        window.open(liveUrl, "_blank", "noopener,noreferrer");
        showToast("Opening secure Stripe Checkout...");
      } else {
        openReceiptModal("Stripe Card Checkout (Preview)", true);
      }
    });

    // PayPal & Venmo buttons
    $("#paypal-btn")?.addEventListener("click", () => {
      if (CFG.payments.paypal.url) {
        window.open(CFG.payments.paypal.url, "_blank", "noopener,noreferrer");
      } else {
        showToast("Add your PayPal.me URL in config.js (payments.paypal.url) to activate.");
      }
    });
    $("#venmo-btn")?.addEventListener("click", () => {
      if (CFG.payments.venmo.url) {
        window.open(CFG.payments.venmo.url, "_blank", "noopener,noreferrer");
      } else {
        showToast("Add your Venmo link in config.js (payments.venmo.url) to activate.");
      }
    });

    // Receipt modal buttons
    $("#receipt-email-btn")?.addEventListener("click", () => emailTreasurer(state.lastReceipt));
    $("#receipt-print-btn")?.addEventListener("click", () => window.print());

    updatePaymentSummary();
  }

  /* -------------------- Boot -------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    const yearEl = $("#current-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    renderHeroReel();
    renderHomeSignatures();
    renderFaqs();
    initContactForm();
    renderCommittee("all");
    initCommitteeFilters();
    renderEvents("all");
    initEventsInteractions();
    renderLinks();
    initLinksInteractions();
    initTrendingFilters();
    initPayments();
    initNavigation();
    loadCommitteeFromCSV();
    loadFaqsFromTxt();
    loadReelFromCSV();
    loadTrendingFromCSV();
  });
})();
