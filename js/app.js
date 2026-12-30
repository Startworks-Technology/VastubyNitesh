/**
 * Vastu by Nitesh - Main Application Logic
 * Pure Vanilla JavaScript: Interactive filters, WhatsApp linking, modals, and dynamic rendering
 */

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initNavDropdown();
  initTattvaElements();
  initServicesFilter();
  initBlogPreview();
  initTestimonials();
  initVideos();
  initInquiryForm();
  initPromptBuilder();
  initReportOrderForm();
  initPlaceSearch();
  initFaqAccordion();
  initFloatingWhatsApp();
  initModal();
});

/* ==========================================================================
   WhatsApp URL Helper
   ========================================================================== */
function getWhatsAppUrl(message) {
  const number = SITE_CONFIG.whatsappNumber;
  const encodedText = encodeURIComponent(message || SITE_CONFIG.whatsappDefaultMsg);
  return `https://wa.me/${number}?text=${encodedText}`;
}

function handleWhatsAppClick(message, source) {
  trackEvent("whatsapp_click", { source: source || "button" });
  const url = getWhatsAppUrl(message);
  window.open(url, "_blank");
}

/* ==========================================================================
   Navigation
   ========================================================================== */
function initNavigation() {
  const toggleBtn = document.getElementById("mobileToggle");
  const navLinks = document.getElementById("navLinks");

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener("click", () => {
      navLinks.classList.toggle("mobile-open");
      const isOpen = navLinks.classList.contains("mobile-open");
      toggleBtn.innerHTML = isOpen ? "✕" : "☰";
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
    });

    // Close when clicking a link
    navLinks.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("mobile-open");
        toggleBtn.innerHTML = "☰";
        toggleBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Soft shadow once the page is scrolled, so the bar separates from content
  const navbar = document.getElementById("navbar");
  if (navbar) {
    const onScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Highlight the menu link for the section currently on screen
  if (navLinks && "IntersectionObserver" in window) {
    const linkById = new Map();
    navLinks.querySelectorAll('a[href^="#"]').forEach(a => linkById.set(a.getAttribute("href").slice(1), a));

    const spy = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        linkById.forEach(a => a.classList.remove("active"));
        const link = linkById.get(entry.target.id);
        if (link) link.classList.add("active");
      });
    }, { rootMargin: "-45% 0px -50% 0px" }); // a thin band across the middle of the screen

    document.querySelectorAll("main > section[id]").forEach(section => spy.observe(section));
  }

  // Header quick WhatsApp button
  const navWaBtn = document.getElementById("navWhatsAppBtn");
  if (navWaBtn) {
    navWaBtn.addEventListener("click", () => {
      handleWhatsAppClick("Namaste Nitesh ji, I am visiting your website and would like to inquire about your Vastu & Astrology consultations.");
    });
  }
}

/* "More" dropdown in the header: click to open, click outside or Escape to close */
function initNavDropdown() {
  document.querySelectorAll(".nav-dropdown").forEach(dropdown => {
    const toggle = dropdown.querySelector(".nav-dropdown-toggle");
    if (!toggle) return;

    const setOpen = (open) => {
      dropdown.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };

    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(!dropdown.classList.contains("open"));
    });

    dropdown.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("click", (e) => { if (!dropdown.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && dropdown.classList.contains("open")) {
        setOpen(false);
        toggle.focus();
      }
    });
  });
}

/* ==========================================================================
   Pancha Tattva (5 Elements of Vastu) Rendering
   ========================================================================== */
function initTattvaElements() {
  const container = document.getElementById("tattvaContainer");
  if (!container || !VASTU_ELEMENTS) return;

  const icons = {
    droplet: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
    wind: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/></svg>`,
    flame: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
    mountain: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>`,
    sun: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`
  };

  const elementKeys = ["jal", "vayu", "agni", "prithvi", "akasha"];

  container.innerHTML = VASTU_ELEMENTS.map((item, index) => `
    <div class="tattva-card" data-element="${elementKeys[index] || 'akasha'}">
      <div class="tattva-icon-box">
        ${icons[item.icon] || icons.sun}
      </div>
      <h4>${item.element}</h4>
      <div class="tattva-zone">${item.zone}</div>
      <p>${item.description}</p>
    </div>
  `).join("");
}

/* ==========================================================================
   Services Grid & Filter Logic
   ========================================================================== */
let activeCategory = "all";

function initServicesFilter() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.getAttribute("data-category");
      renderServices();
    });
  });

  renderServices();
}

function renderServices() {
  const container = document.getElementById("servicesGrid");
  if (!container || !SERVICES_DATA) return;

  const filtered = activeCategory === "all" 
    ? SERVICES_DATA 
    : SERVICES_DATA.filter(s => s.category === activeCategory);

  const checkIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
  const waIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>`;
  const modeIcon = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block; vertical-align:-1px; margin-right:3px;"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;

  container.innerHTML = filtered.map(service => `
    <div class="service-card ${service.highlight ? 'highlight' : ''}" data-service-id="${service.id}">
      <div class="service-badge-strip">
        <span class="service-type">${modeIcon} ${service.type}</span>
        ${service.tag ? `<span class="service-featured-tag">${service.tag}</span>` : ''}
      </div>

      <h3 class="service-title">${service.title}</h3>

      <div class="service-pricing">
        <span class="service-price">${service.formattedPrice}</span>
        <span class="service-tax">INR / session</span>
      </div>

      <p class="service-summary">${service.summary}</p>

      <ul class="service-features">
        ${service.features.slice(0, 3).map(f => `
          <li>${checkIcon} <span>${f}</span></li>
        `).join("")}
      </ul>

      <div class="service-actions">
        <button class="btn btn-whatsapp" onclick="handleWhatsAppClick('${escapeQuotes(service.whatsappMsg)}')">
          ${waIcon}
          <span>Book via WhatsApp</span>
        </button>
        <button class="btn btn-outline btn-sm" onclick="openServiceModal('${service.id}')">
          View Deliverables & Details
        </button>
      </div>
    </div>
  `).join("");
}

function escapeQuotes(str) {
  return str.replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

/* ==========================================================================
   Service Details Modal
   ========================================================================== */
function initModal() {
  const overlay = document.getElementById("serviceModalOverlay");
  const closeBtn = document.getElementById("modalCloseBtn");

  if (closeBtn && overlay) {
    closeBtn.addEventListener("click", closeModal);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
  }
}

function openServiceModal(serviceId) {
  const service = SERVICES_DATA.find(s => s.id === serviceId);
  if (!service) return;

  const overlay = document.getElementById("serviceModalOverlay");
  const titleEl = document.getElementById("modalTitle");
  const categoryEl = document.getElementById("modalCategory");
  const priceEl = document.getElementById("modalPrice");
  const summaryEl = document.getElementById("modalSummary");
  const featuresList = document.getElementById("modalFeaturesList");
  const waBtn = document.getElementById("modalWhatsAppBtn");

  titleEl.textContent = service.title;
  categoryEl.textContent = `${service.categoryLabel} • ${service.type}`;
  priceEl.textContent = `${service.formattedPrice} INR`;
  summaryEl.textContent = service.summary;

  const checkIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
  featuresList.innerHTML = service.features.map(f => `
    <li style="display:flex; align-items:flex-start; gap:0.6rem; margin-bottom:0.75rem; font-size:0.9rem;">
      <span style="color:var(--primary); margin-top:2px;">${checkIcon}</span>
      <span>${f}</span>
    </li>
  `).join("");

  waBtn.onclick = () => {
    handleWhatsAppClick(service.whatsappMsg);
  };

  overlay.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  const overlay = document.getElementById("serviceModalOverlay");
  if (overlay) {
    overlay.classList.remove("open");
    document.body.style.overflow = "auto";
  }
}

/* ==========================================================================
   Testimonials Rendering
   ========================================================================== */
function initTestimonials() {
  const container = document.getElementById("testimonialsGrid");
  if (!container || !TESTIMONIALS_DATA) return;

  const starIcon = `<span style="color:var(--accent-brass);">★</span>`;

  const cardHtml = (t) => {
    const initials = t.name.split(" ").map(n => n[0]).slice(0, 2).join("");
    return `
      <div class="testimonial-card ${t.pinned ? 'pinned' : ''}">
        <div>
          ${t.pinned ? `<div class="testimonial-pinned-tag">📌 Client Highlight</div>` : ''}
          <div class="testimonial-stars">
            ${starIcon.repeat(t.rating)}
          </div>
          <p class="testimonial-quote">"${t.text}"</p>
        </div>
        <div class="testimonial-author">
          <div class="author-avatar">${initials}</div>
          <div class="author-info">
            <h5>${t.name}</h5>
            <span>${t.role}</span>
          </div>
        </div>
      </div>
    `;
  };

  // Masonry layout: each card keeps its natural height (no empty space inside
  // short reviews) and goes into whichever column is currently shortest, so the
  // first reviews still read across the top row.
  const twoCols = window.matchMedia("(max-width: 1024px)");
  const oneCol = window.matchMedia("(max-width: 860px)");

  const layout = () => {
    const count = oneCol.matches ? 1 : twoCols.matches ? 2 : 3;
    const columns = Array.from({ length: count }, () => ({ weight: 0, html: [] }));

    TESTIMONIALS_DATA.forEach(t => {
      const target = columns.reduce((a, b) => (b.weight < a.weight ? b : a));
      target.html.push(cardHtml(t));
      // Rough card height: fixed parts plus the length of the review text
      target.weight += 220 + t.text.length + (t.pinned ? 30 : 0);
    });

    container.innerHTML = columns.map(c => `<div class="testimonials-column">${c.html.join("")}</div>`).join("");
  };

  layout();
  twoCols.addEventListener("change", layout);
  oneCol.addEventListener("change", layout);
}

/* ==========================================================================
   WhatsApp Inquiry Form
   ========================================================================== */
function initInquiryForm() {
  const select = document.getElementById("inquiryServiceSelect");
  const form = document.getElementById("whatsappInquiryForm");

  if (select && SERVICES_DATA) {
    SERVICES_DATA.forEach(s => {
      const option = document.createElement("option");
      option.value = s.title;
      option.textContent = `${s.title} (${s.formattedPrice})`;
      select.appendChild(option);
    });
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("clientName").value.trim() || "Visitor";
      const service = document.getElementById("inquiryServiceSelect").value;
      const notes = document.getElementById("clientNotes").value.trim();

      const composedMessage = `Namaste Nitesh ji,
My name is ${name}.
I am interested in consulting with you for: *${service}*.
${notes ? `Additional details: ${notes}` : 'Please share the consultation process and available timings.'}`;

      trackEvent("inquiry_form_submit", { service });
      handleWhatsAppClick(composedMessage, "inquiry_form");
    });
  }
}

/* ==========================================================================
   Latest YouTube Videos Slider
   ========================================================================== */
function initVideos() {
  const track = document.getElementById("videoTrack");
  const section = document.getElementById("videos");
  if (!track || !section) return;

  // The list comes from js/youtube-videos.js; hide the section if it is missing or empty
  const videos = typeof YOUTUBE_VIDEOS !== "undefined" && Array.isArray(YOUTUBE_VIDEOS) ? YOUTUBE_VIDEOS.slice(0, 12) : [];
  if (videos.length === 0) {
    section.hidden = true;
    return;
  }

  videos.forEach(video => {
    const card = document.createElement("article");
    card.className = "video-card";

    // Thumbnail first; the YouTube player only loads when the visitor presses play
    const thumb = document.createElement("button");
    thumb.type = "button";
    thumb.className = "video-thumb";
    thumb.setAttribute("aria-label", `Play video: ${video.title}`);

    const img = document.createElement("img");
    img.src = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
    img.alt = "";
    img.loading = "lazy";
    img.width = 480;
    img.height = 360;
    thumb.appendChild(img);

    const play = document.createElement("span");
    play.className = "video-play";
    play.setAttribute("aria-hidden", "true");
    thumb.appendChild(play);

    if (video.isShort) {
      const badge = document.createElement("span");
      badge.className = "video-badge";
      badge.textContent = "Short";
      thumb.appendChild(badge);
    }

    thumb.addEventListener("click", () => {
      const frame = document.createElement("iframe");
      frame.className = "video-frame";
      frame.src = `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`;
      frame.title = video.title;
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      frame.allowFullscreen = true;
      thumb.replaceWith(frame);
    });

    const title = document.createElement("h3");
    title.className = "video-title";
    const link = document.createElement("a");
    link.href = `https://www.youtube.com/watch?v=${video.id}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = video.title; // textContent: titles are never treated as HTML
    title.appendChild(link);

    const date = document.createElement("span");
    date.className = "video-date";
    date.textContent = /^\d{4}-\d{2}-\d{2}$/.test(video.published) ? formatDate(video.published) : "";

    card.append(thumb, title, date);
    track.appendChild(card);
  });

  const prev = document.getElementById("videoPrev");
  const next = document.getElementById("videoNext");
  if (!prev || !next) return;

  const step = () => {
    const card = track.querySelector(".video-card");
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return card ? card.getBoundingClientRect().width + gap : track.clientWidth;
  };
  const updateButtons = () => {
    prev.disabled = track.scrollLeft <= 4;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
  };

  prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
  next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
  track.addEventListener("scroll", updateButtons, { passive: true });
  window.addEventListener("resize", updateButtons);
  updateButtons();
}

/* ==========================================================================
   Birth Detail Formatting Helpers
   ========================================================================== */
// "1990-08-15" -> "15 August 1990" (unambiguous across DD/MM and MM/DD readers)
function formatDate(iso) {
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}

// "14:05" -> "2:05 PM (local time at birthplace)"
function formatTime(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix} (local time at birthplace)`;
}

function todayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/* ==========================================================================
   Place Search - suggestions for birth place / current place fields
   ========================================================================== */
// Typed text plus coordinates when a suggestion was picked, e.g.
// "Jaipur, Rajasthan, India (26.92°N, 75.82°E)". Coordinates help the AI cast the chart.
function placeLabel(input) {
  const text = input.value.replace(/\s+/g, " ").trim();
  const lat = parseFloat(input.dataset.lat);
  const lon = parseFloat(input.dataset.lon);
  if (Number.isNaN(lat) || Number.isNaN(lon)) return text;
  const fmt = (v, pos, neg) => `${Math.abs(v).toFixed(2)}°${v >= 0 ? pos : neg}`;
  return `${text} (${fmt(lat, "N", "S")}, ${fmt(lon, "E", "W")})`;
}

// Both place services are free and need no key. Only the typed place name is sent.
const CHART_API = "https://jagannatha-hora-359167915530.europe-west1.run.app";

async function fetchJson(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// Photon (OpenStreetMap) also knows small villages, so it is the backup for the city list
async function searchPhoton(query, limit) {
  const data = await fetchJson(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=${limit}&lang=en&layer=city&layer=district&layer=locality&layer=county`, {}, 6000);
  return (data.features || []).map(f => {
    const p = f.properties || {};
    const [lon, lat] = (f.geometry && f.geometry.coordinates) || [];
    return { label: [p.name, p.state, p.country].filter(Boolean).join(", "), lat, lon };
  });
}

const toPlace = (r) => ({ label: r.displayName, lat: r.latitude, lon: r.longitude });

// Places matching the typed text. Throws only when neither service could be reached.
async function findPlaces(query, limit) {
  let cityListWorked = false;
  try {
    const data = await fetchJson(`${CHART_API}/location/autocomplete?query=${encodeURIComponent(query)}&limit=${limit}`, {}, 6000);
    cityListWorked = true;
    if (data.results.length) return data.results.map(toPlace);
  } catch (err) {
    console.warn("City list not available:", err);
  }
  try {
    return await searchPhoton(query, limit);
  } catch (err) {
    if (cityListWorked) return [];
    throw err;
  }
}

function initPlaceSearch() {
  document.querySelectorAll("input[data-place-search]").forEach(input => {
    const wrap = input.parentElement;
    wrap.classList.add("place-field");

    const list = document.createElement("ul");
    list.className = "place-suggest";
    list.setAttribute("role", "listbox");
    list.hidden = true;
    wrap.appendChild(list);

    let timer = null;
    let requestId = 0;
    let items = [];
    let activeIndex = -1;

    const close = () => { list.hidden = true; activeIndex = -1; };

    const choose = (item) => {
      input.value = item.label;
      input.dataset.lat = item.lat;
      input.dataset.lon = item.lon;
      close();
      input.dispatchEvent(new Event("change", { bubbles: true }));
    };

    const render = () => {
      list.innerHTML = "";
      items.forEach((item, i) => {
        const li = document.createElement("li");
        li.setAttribute("role", "option");
        li.textContent = item.label; // textContent: place names are never treated as HTML
        li.classList.toggle("active", i === activeIndex);
        // mousedown fires before the input loses focus, so the pick is not lost
        li.addEventListener("mousedown", (e) => { e.preventDefault(); choose(item); });
        list.appendChild(li);
      });
      list.hidden = items.length === 0;
    };

    const showNote = (text) => {
      items = [];
      activeIndex = -1;
      const li = document.createElement("li");
      li.className = "place-note";
      li.textContent = text;
      li.addEventListener("mousedown", (e) => e.preventDefault());
      list.replaceChildren(li);
      list.hidden = document.activeElement !== input;
    };

    const search = async (query) => {
      const id = ++requestId;
      try {
        const found = await findPlaces(query, 6);
        if (id !== requestId) return; // a newer search has started

        const seen = new Set();
        items = found.filter(item => {
          if (!item.label || typeof item.lat !== "number" || seen.has(item.label)) return false;
          seen.add(item.label);
          return true;
        });
        activeIndex = -1;
        if (items.length) render();
        else showNote("No match found. Check the spelling, or try the nearest city.");
      } catch (err) {
        // Suggestions are a convenience: if the service is down the visitor can still type the place
        if (id === requestId) showNote("Suggestions are not available right now. Type the city, state and country.");
      }
    };

    input.addEventListener("input", () => {
      // Edited by hand: the stored coordinates no longer match the text
      delete input.dataset.lat;
      delete input.dataset.lon;
      clearTimeout(timer);
      const query = input.value.trim();
      if (query.length < 3) { requestId++; items = []; close(); return; }
      timer = setTimeout(() => search(query), 300);
    });

    input.addEventListener("keydown", (e) => {
      if (list.hidden || items.length === 0) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        activeIndex = (activeIndex + step + items.length) % items.length;
        render();
      } else if (e.key === "Enter" && activeIndex >= 0) {
        e.preventDefault();
        choose(items[activeIndex]);
      } else if (e.key === "Escape") {
        close();
      }
    });

    input.addEventListener("blur", close);
  });
}

/* ==========================================================================
   Paid AI Question Report - WhatsApp Order Form
   ========================================================================== */
function initReportOrderForm() {
  const form = document.getElementById("reportOrderForm");
  if (!form) return;

  const $ = (id) => document.getElementById(id);
  const errorEl = $("roError");
  const clean = (el) => el.value.replace(/\s+/g, " ").trim();

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = clean($("roName"));
    const email = clean($("roEmail"));
    const dob = $("roDob").value;
    const tob = $("roTob").value;
    const pob = clean($("roPob"));
    const ask = clean($("roQuestion"));

    let problem = null;
    if (!name) problem = ["Please enter your name.", "roName"];
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problem = ["Please enter a valid email address for the PDF.", "roEmail"];
    else if (!dob) problem = ["Please enter your date of birth.", "roDob"];
    else if (dob > todayIso()) problem = ["Date of birth cannot be in the future.", "roDob"];
    else if (!pob) problem = ["Please enter your place of birth.", "roPob"];
    else if (!ask) problem = ["Please type your question.", "roQuestion"];

    if (problem) {
      errorEl.textContent = problem[0];
      errorEl.hidden = false;
      $(problem[1]).focus();
      return;
    }
    errorEl.hidden = true;

    trackEvent("report_order_submit", { value: 299, currency: "INR" });
    handleWhatsAppClick(`Namaste Nitesh ji,
I would like to order the *AI Question Report (₹299 per question)*.

Name: ${name}
Email: ${email}
Date of birth: ${formatDate(dob)}
Time of birth: ${tob ? formatTime(tob) : "Not known"}
Place of birth: ${pob}

My question: ${ask}

Please share the payment details.`, "report_order_form");
  });
}

/* ==========================================================================
   AI Prompt Generator
   ========================================================================== */
function initPromptBuilder() {
  const form = document.getElementById("promptBuilderForm");
  if (!form) return;

  const $ = (id) => document.getElementById(id);
  const tabs = document.querySelectorAll(".prompt-tab");
  const fieldGroups = document.querySelectorAll(".prompt-fields");
  const status = $("pgStatus");
  const statusText = $("pgStatusText");
  const openHint = $("pgOpenHint");
  const copyBtn = $("pgCopyBtn");
  const copyLabel = $("pgCopyLabel");
  const errorEl = $("pgError");
  const openLinks = $("pgOpenLinks");
  const tob = $("pgTob");
  const question = $("pgQuestion");
  let mode = "vastu";

  const questionHints = {
    vastu: "e.g. Why is cash flow stuck since we moved into this flat?",
    astro: "e.g. Is this a good year to change jobs?",
    prashna: "e.g. Will I get the job I interviewed for this week?"
  };
  const questionFlag = $("pgQuestionFlag");

  // The prompt is kept in memory only; visitors copy it, they do not read it on the page
  let currentPrompt = "";
  const idleStatus = statusText.textContent;
  const idleHint = openHint.textContent;

  // Changes whenever the result is reset, so a slow chart reply for old details is ignored
  let resultId = 0;

  function clearResult() {
    resultId++;
    currentPrompt = "";
    status.classList.remove("ready");
    statusText.textContent = idleStatus;
    openHint.textContent = idleHint;
    copyBtn.disabled = true;
    openLinks.hidden = true;
    errorEl.hidden = true;
  }

  function setMode(next) {
    mode = next;
    tabs.forEach(t => {
      const on = t.dataset.mode === mode;
      t.classList.toggle("active", on);
      t.setAttribute("aria-pressed", String(on));
    });
    fieldGroups.forEach(g => { g.hidden = g.dataset.fields !== mode; });
    question.placeholder = questionHints[mode];
    // Prashna answers one specific question, so there it is required
    questionFlag.textContent = mode === "prashna" ? "*" : "(Optional)";
    questionFlag.classList.toggle("prompt-required", mode === "prashna");
    clearResult();
  }

  tabs.forEach(t => t.addEventListener("click", () => setMode(t.dataset.mode)));
  question.placeholder = questionHints[mode];

  // Collapse whitespace so pasted text cannot break the prompt layout
  const clean = (el) => el.value.replace(/\s+/g, " ").trim();

  // Every prompt asks for the same compact shape, so the AI returns a summary, not a long report
  const SUMMARY_RULES = (language, words = 350) => `How to write it:
- Keep it short: under ${words} words in total, with at most 3 bullet points under each heading unless the heading asks for more.
- Use exactly the headings above, in that order. No introduction or closing remarks.
- Be specific to my details. Leave out any line that could apply to anyone.
- Use simple everyday words. If you must use a technical term, explain it in a few words.
- Be honest about difficult points, but calm and practical. Do not frighten me or promise results.
- Do not predict death or serious illness. For health, legal or money decisions, tell me to consult a professional.
- If something cannot be judged from what I gave you, say so instead of guessing.
- Answer in ${language}.`;

  // ---- D1, D9, D10 and D60 charts, calculated by an outside service. No key needed. ----
  const CHART_ENDPOINT = `${CHART_API}/horoscope?dasha_scope=vimsottari`;
  const CHART_POINTS = ["Ascendant", "Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
  const SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
  const NAKSHATRAS = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha",
    "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
    "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];

  const VARGAS = { D9: "D-9_navamsa", D10: "D-10_dasamsa", D60: "D-60_shastiamsa" };
  // The D60 deity list uses its own spellings for three of the points
  const DEITY_KEYS = { Ascendant: "Lagna", Rahu: "Raagu", Ketu: "Kethu" };
  const SIGN_LORDS = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];

  // Order used by the service for Shadbala. Rahu and Ketu have none.
  const SHADBALA_PLANETS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  const DASHA_NAMES = { Raagu: "Rahu", Kethu: "Ketu" };

  // Houses and natural significators (karakas) to judge for each choice in the form
  const FOCUS_POINTS = {
    "General life overview": { houses: [1, 4, 7, 10], karakas: "Sun and Moon" },
    "Career and job": { houses: [10, 6, 2, 11], karakas: "Saturn and Sun" },
    "Business and entrepreneurship": { houses: [7, 10, 2, 11], karakas: "Mercury and Jupiter" },
    "Money and investments": { houses: [2, 11, 5, 9], karakas: "Jupiter and Venus" },
    "Marriage and relationships": { houses: [7, 2, 4, 11], karakas: "Venus and Jupiter" },
    "Health and wellbeing": { houses: [1, 6, 8, 12], karakas: "Sun and Moon" },
    "Education and studies": { houses: [4, 5, 9, 2], karakas: "Mercury and Jupiter" },
    "Property and home": { houses: [4, 2, 11, 12], karakas: "Mars and Moon" },
    "Travel or relocation": { houses: [3, 9, 12, 4], karakas: "Moon and Rahu" }
  };

  // A typed question or "Something else" has no fixed houses, so the AI picks them from the question
  function focusLine(topic) {
    const f = FOCUS_POINTS[topic];
    if (!f) return "Choose the house that rules my question, name it, and judge that house, its lord and the planets in it.";
    return `Judge mainly houses ${f.houses.join(", ")} (house ${f.houses[0]} matters most), their lords and the planets in them, along with ${f.karakas} as natural significators.`;
  }

  // Coordinates of the picked suggestion, or the best match when the place was only typed
  async function locatePlace(input) {
    const lat = parseFloat(input.dataset.lat);
    const lon = parseFloat(input.dataset.lon);
    if (!Number.isNaN(lat) && !Number.isNaN(lon)) return { label: clean(input), lat, lon };

    const query = clean(input);
    let match;
    try {
      match = toPlace(await fetchJson(`${CHART_API}/location/search?query=${encodeURIComponent(query)}`));
    } catch (err) {
      match = (await searchPhoton(query, 1))[0];
    }
    if (!match || typeof match.lat !== "number") throw new Error("Place not found");
    return match;
  }

  // utcOffset is given for Prashna (the visitor's own clock). For a birth it is left out, and
  // the service works out the offset that applied at that place on that date.
  async function fetchCharts({ date, time, placeInput, utcOffset }) {
    const place = await locatePlace(placeInput);
    const fixedOffset = typeof utcOffset === "number";
    const data = await fetchJson(CHART_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date,
        time: `${time}:00`,
        place: place.label,
        latitude: place.lat,
        longitude: place.lon,
        timezone: fixedOffset ? utcOffset : 5.5,
        timezone_mode: fixedOffset ? "file" : "auto",
        ayanamsa_mode: "LAHIRI",
        node_type: "mean"
      })
    });

    const usedOffset = data.birth_details.timezone_used;
    if (typeof usedOffset !== "number") throw new Error("Time zone missing");
    if (fixedOffset ? Math.abs(usedOffset - utcOffset) > 0.01 : data.birth_details.timezone_source !== "derived") {
      throw new Error("Time zone could not be confirmed");
    }

    const d1 = data.horoscope.divisional_charts["D-1_rasi"];
    const states = data.horoscope.planetary_states;
    const lagnaSign = SIGNS.indexOf(d1.Ascendant.sign);

    const rows = CHART_POINTS.map(name => {
      const { sign, longitude } = d1[name];
      const signIndex = SIGNS.indexOf(sign);
      if (signIndex < 0 || typeof longitude !== "number" || longitude < 0 || longitude >= 30) {
        throw new Error(`Unexpected position for ${name}`);
      }
      const minutes = Math.floor(longitude * 60);
      const pada = Math.floor((signIndex * 30 + longitude) / (10 / 3)); // 108 padas in the zodiac
      const isNode = name === "Rahu" || name === "Ketu";
      const row = {
        name: name === "Ascendant" ? "Lagna" : name,
        sign,
        degree: `${Math.floor(minutes / 60)}°${String(minutes % 60).padStart(2, "0")}'`,
        house: (signIndex - lagnaSign + 12) % 12 + 1,
        nakshatra: NAKSHATRAS[Math.floor(pada / 4)],
        pada: pada % 4 + 1
      };
      if (isNode || states.retrograde_planets.includes(name)) row.retrograde = true;
      if (states.combusted_planets.includes(name)) row.combust = true;
      return row;
    });

    // Sign and house in each divisional chart, counting houses from that chart's own Lagna.
    // The service's good/bad label for D60 deities is left out, as some of them look wrong.
    const vargas = {};
    Object.entries(VARGAS).forEach(([id, key]) => {
      const chart = data.horoscope.divisional_charts[key];
      const lagna = SIGNS.indexOf(chart.Ascendant.sign);
      vargas[id] = {};
      CHART_POINTS.forEach(name => {
        const signIndex = SIGNS.indexOf(chart[name].sign);
        if (lagna < 0 || signIndex < 0) throw new Error(`Unexpected ${id} position for ${name}`);
        let text = `${chart[name].sign}, house ${(signIndex - lagna + 12) % 12 + 1}`;
        if (id === "D60") {
          const deity = data.horoscope.shashtiamsa_rulers[DEITY_KEYS[name] || name].shashtiamsa_name;
          if (!deity) throw new Error(`D60 deity missing for ${name}`);
          text += `, deity ${deity}`;
        }
        vargas[id][name === "Ascendant" ? "Lagna" : name] = text;
      });
    });

    const shadbala = readShadbala(data.horoscope);
    const sensitive = sensitivePoints(data.horoscope.divisional_charts);
    return {
      rows, vargas, shadbala, sensitive, place,
      dasha: readDasha(data.horoscope, { rows, shadbala, sensitive }),
      offset: offsetLabel(Math.round(usedOffset * 60))
    };
  }

  // Total strength in rupas against the minimum each planet needs. 100% or more is strong.
  function readShadbala(horoscope) {
    const rupas = horoscope.shad_bala[7];
    const required = horoscope.shad_bala_required;
    const result = {};
    SHADBALA_PLANETS.forEach((name, i) => {
      if (!(rupas[i] > 0) || !(required[i] > 0)) throw new Error(`Shadbala missing for ${name}`);
      const percent = Math.round(rupas[i] / required[i] * 100);
      result[name] = { rupas: rupas[i], required: required[i], percent, verdict: percent >= 100 ? "strong" : "weak" };
    });
    return result;
  }

  // 64th Navamsa: the 4th sign from the Moon's sign in D9. 22nd Drekkana: the 8th sign from the Lagna in D3.
  function sensitivePoints(charts) {
    const point = (from, count) => {
      const start = SIGNS.indexOf(from.sign);
      if (start < 0) throw new Error("Sensitive point could not be calculated");
      const sign = (start + count - 1) % 12;
      return { sign: SIGNS[sign], lord: SIGN_LORDS[sign] };
    };
    return {
      "64th Navamsa (from Moon)": point(charts["D-9_navamsa"].Moon, 4),
      "22nd Drekkana (from Lagna)": point(charts["D-3_drekkana"].Ascendant, 8)
    };
  }

  // The Mahadasha-Antardasha running today and those starting in the next 12 months, each with
  // the strength of its two planets and an alert when either rules a sensitive point
  function readDasha(horoscope, { rows, shadbala, sensitive }) {
    const periods = [];
    horoscope.graha_dashas.vimsottari.forEach(([lords, start]) => {
      const [maha, antar] = lords.split("-").map(n => DASHA_NAMES[n] || n);
      const last = periods[periods.length - 1];
      if (last && last.maha === maha && last.antar === antar) return;
      if (last) last.end = start.slice(0, 10);
      periods.push({ maha, antar, start: start.slice(0, 10) });
    });

    const today = todayIso();
    const yearAhead = `${Number(today.slice(0, 4)) + 1}${today.slice(4)}`;
    const upcoming = periods.filter(p => p.end > today && p.start <= yearAhead);
    if (!upcoming.length || upcoming[0].start > today) throw new Error("Running dasha not found");

    const strength = (name) => {
      if (shadbala[name]) return `${shadbala[name].percent}%, ${shadbala[name].verdict}`;
      const lord = SIGN_LORDS[SIGNS.indexOf(rows.find(r => r.name === name).sign)];
      return `no Shadbala of its own, use its sign lord ${lord}: ${shadbala[lord].percent}%, ${shadbala[lord].verdict}`;
    };

    return upcoming.map(({ maha, antar, start, end }) => {
      const period = {
        mahadasha: maha, antardasha: antar, from: start, to: end,
        running_today: start <= today,
        mahadasha_shadbala: strength(maha), antardasha_shadbala: strength(antar)
      };
      const alerts = [];
      Object.entries(sensitive).forEach(([label, { lord }]) => {
        if (lord === maha) alerts.push(`Mahadasha lord ${maha} rules the ${label}`);
        if (lord === antar) alerts.push(`Antardasha lord ${antar} rules the ${label}`);
      });
      if (alerts.length) period.alert = alerts;
      return period;
    });
  }

  // How the four charts work together in a birth chart. Prashna has its own rules below.
  const CHART_ROLES = `- Base the analysis on all four charts together, never on the D1 alone:
  - D1 (Rasi): the main promise and the houses involved.
  - D9 (Navamsa): the true strength of each planet, and marriage. Check whether it supports the D1.
  - D10 (Dasamsa): career, work and public standing.
  - D60 (Shashtiamsa): past karma and the deity behind each planet. It changes about every 2 minutes, so use it to confirm, not to decide alone.
- Call something strong only if the D1 and at least one other chart support it. If the charts disagree, say it is mixed and name the charts.
- If the JSON gives Shadbala, check it for every planet you rely on. A planet marked weak cannot give its full results even when well placed, and a strong one gives clearer results, good or bad, according to the houses it rules and sits in.
- Give a reason for every main point and name the chart, for example "10th lord Jupiter in the 4th house in D1".`;

  // Prashna judges the one house that rules the question, through D1, D9, D10 and Shadbala.
  // The question decides the house, as the topic dropdown may have been left on its default.
  function prashnaRules(topic) {
    const f = FOCUS_POINTS[topic];
    const usual = f ? ` For "${topic}" it is usually house ${f.houses[0]}, supported by houses ${f.houses.slice(1).join(", ")}. If my question is clearly about something else, use the house that rules my question instead.` : "";
    return `- First choose the relevant house: the one that rules my question, and name it.${usual}
- Judge that relevant house and its lord through these, in this order:
  - D1 (Rasi): the house, its lord, where the lord sits, and the planets in the house. This is the main answer.
  - D9 (Navamsa): whether the D1 lord of the relevant house is well placed, and so whether the result holds.
  - D10 (Dasamsa): where the same lord sits, and whether the matter turns into real action or results.
  - Shadbala: the strength of that lord and of the planets in the house. A weak lord delays or reduces the result even when well placed.
- Use the D60 only to confirm. It must not change the answer.
- Give a reason for every main point and name the chart, for example "10th lord Jupiter in the 4th house in D1".`;
  }

  const hasAlert = (chart) => Boolean(chart) && chart.dasha.some(d => d.alert);

  const ALERT_HEADING = "Dasha Alert - start with \"ALERT\". For each period with an alert, give the planet, whether it rules the 64th Navamsa or the 22nd Drekkana, the dates, and one sensible precaution.";

  // Left out when the charts could not be added, as the AI then has no strengths or alerts to read
  const dashaRules = (chart) => `${chart ? `
- Predict dasha results from the Shadbala of the Mahadasha and Antardasha planets, together with the houses they rule and sit in. The Mahadasha planet sets the overall theme and the Antardasha planet the events. If one is strong and the other weak, say the results are mixed or delayed.` : ""}${hasAlert(chart) ? `
- An alert means the planet rules the 64th Navamsa or the 22nd Drekkana, traditionally a time for extra care. Explain it calmly as a time to be careful, and weigh it with that planet's Shadbala. Never link it to death, serious illness or a certain bad event.` : ""}`;

  // The charts as JSON, one planet per line so it stays compact
  function chartText(chart, title, topic) {
    if (!chart) return "";
    const lagna = SIGNS.indexOf(chart.rows[0].sign);
    const focus = FOCUS_POINTS[topic];
    // Lords and occupants follow directly from the D1, so the AI does not have to count houses
    const houses = (focus ? focus.houses : Array.from({ length: 12 }, (_, i) => i + 1)).map(house => {
      const sign = (lagna + house - 1) % 12;
      const lord = SIGN_LORDS[sign];
      return {
        house, sign: SIGNS[sign], lord,
        lord_in_house: chart.rows.find(r => r.name === lord).house,
        planets: chart.rows.slice(1).filter(r => r.house === house).map(r => r.name)
      };
    });
    const settings = {
      zodiac: "sidereal", ayanamsa: "Lahiri", nodes: "mean", houses: "whole sign",
      place: chart.place.label, utc_offset: chart.offset
    };
    return `
${title}, already calculated:
{
"settings": ${JSON.stringify(settings)},
"D1": [
${chart.rows.map(row => JSON.stringify(row)).join(",\n")}
],
"D1_houses": [
${houses.map(h => JSON.stringify(h)).join(",\n")}
],
${Object.entries(chart.vargas).map(([id, v]) => `"${id}": ${JSON.stringify(v)}`).join(",\n")},
"shadbala": {
${Object.entries(chart.shadbala).map(([name, s]) => `"${name}": ${JSON.stringify(s)}`).join(",\n")}
},
"sensitive_points": ${JSON.stringify(chart.sensitive)},
"vimshottari_dasha": [
${chart.dasha.map(d => JSON.stringify(d)).join(",\n")}
]
}

Use this JSON exactly as given. Do not recalculate or change it. A planet is retrograde or combust only if marked so. In D9, D10 and D60, houses are counted from the Lagna of that chart. Shadbala is in rupas, and percent compares it with the minimum that planet needs. Rahu and Ketu have no Shadbala.
`;
  }

  function buildVastuPrompt() {
    const rooms = clean($("pgRooms"));
    if (!rooms) return { error: "Please describe where your main rooms are placed.", focus: $("pgRooms") };

    const facing = $("pgFacing").value;
    const city = clean($("pgCity"));
    const ask = clean(question);
    const noDemolition = $("pgNoDemolition").checked;
    // A typed question replaces the dropdown choice, so the two cannot pull the answer apart
    const aim = ask ? "my specific question" : "my main concern";

    const details = [
      `- Property type: ${$("pgPropertyType").value}`,
      `- Main entrance facing: ${facing === "Not sure" ? "Not sure (tell me in one line how to find it with a phone compass)" : facing}`,
      city ? `- Location: ${city}` : null,
      `- Room placements: ${rooms}`,
      ask ? `- My specific question: ${ask}` : `- Main concern: ${$("pgConcern").value}`
    ].filter(Boolean).join("\n");

    const remedyLine = noDemolition
      ? "one simple non-demolition remedy for each imbalance (placement, colours, lighting, metals, plants). No breaking of walls or structural changes."
      : "one remedy for each imbalance, starting with the simplest non-structural option.";

    const headings = [
      ask ? "Direct Answer - answer my specific question in 1 to 2 sentences." : null,
      "Overall Verdict - one line: good, average or needs attention, and the main reason.",
      "What Is Working - the placements that are already favourable, and why.",
      `Top 3 Imbalances - in order of priority. For each one, name the room, its direction, the element (Pancha Tattva) or zone it disturbs, and how that relates to ${aim}.`,
      `Remedies - ${remedyLine}`,
      "Do This Week - the 2 most useful actions to start with."
    ].filter(Boolean).map((h, i) => `${i + 1}. ${h}`).join("\n");

    return {
      text: `Act as an experienced Vastu Shastra consultant who gives practical advice for modern homes and workplaces.

My property details:
${details}

How to judge it:
- Use the 16 Vastu zones and the five elements, and give most weight to ${aim}.
- Judge only the rooms and directions I listed. Do not assume where anything else is. If one missing detail would change your advice, ask me for it in one line under the last heading.
- Do not invent an imbalance. If there are fewer than three, list only those.

Reply under these headings:
${headings}

${SUMMARY_RULES($("pgLanguage").value)}`
    };
  }

  function buildAstroPrompt() {
    const dob = $("pgDob").value;
    const pob = clean($("pgPob"));
    if (!dob) return { error: "Please enter your date of birth.", focus: $("pgDob") };
    if (dob > todayIso()) return { error: "Date of birth cannot be in the future.", focus: $("pgDob") };
    if (!pob) return { error: "Please enter your place of birth.", focus: $("pgPob") };
    if (!tob.value) {
      return { error: "Please enter your birth time. If you don't know it, use the Prashna Kundali tab instead.", focus: tob };
    }

    const ask = clean(question);
    // A typed question replaces the focus area. With no focus, all 12 houses go in the prompt
    // and the AI picks the ones that rule the question.
    const focus = ask ? null : $("pgFocus").value;
    const aim = ask ? "my specific question" : "my focus area";

    const details = [
      `- Today's date: ${formatDate(todayIso())}`,
      `- Date of birth: ${formatDate(dob)}`,
      `- Time of birth: ${formatTime(tob.value)}`,
      `- Place of birth: ${placeLabel($("pgPob"))}`,
      ask ? `- My specific question: ${ask}` : `- Focus area: ${focus}`
    ].filter(Boolean).join("\n");

    const headings = (chart) => [
      ask ? "Direct Answer - answer my specific question in 1 to 2 sentences, with the main chart reason." : null,
      "Chart Snapshot - my Lagna, Moon sign and birth Nakshatra, and what they say about me in one line.",
      `What My Four Charts Show - one bullet each for D1, D9, D10 and D60 on ${aim}, then one line with the combined conclusion.`,
      chart
        ? `Current Period - the Mahadasha and Antardasha marked running_today, with their dates. For each of the two planets, give its Shadbala percent, whether that makes its results strong or weak, and what it means for ${aim}.`
        : `Current Period - my Vimshottari Mahadasha and Antardasha running today, with approximate dates, and what they mean for ${aim}.`,
      hasAlert(chart) ? ALERT_HEADING : null,
      `D60 Deity Insight - name the D60 (Shashtiamsa) deity of my Lagna and of the planet that matters most for ${aim}, and what each one indicates.`,
      "Next 12 Months - counted from today, the more favourable and the more cautious periods, by month.",
      `What To Do - 2 or 3 practical steps for ${aim}, and one simple free remedy. No expensive rituals or gemstones.`
    ].filter(Boolean).map((h, i) => `${i + 1}. ${h}`).join("\n");

    return {
      chart: { date: dob, time: tob.value.slice(0, 5), placeInput: $("pgPob") },
      text: (chart) => `Act as an experienced Vedic astrologer (Jyotish). Use the sidereal zodiac with Lahiri ayanamsa.

My birth details:
${details}
${chartText(chart, "My D1, D9, D10 and D60 charts, Shadbala and dasha", focus)}
How to judge it:
- ${focusLine(focus)}
${CHART_ROLES}
- Base all timing on the dasha running today, then on transits. Give months or a range, not exact days.${dashaRules(chart)}

Reply under these headings:
${headings(chart)}

${SUMMARY_RULES($("pgLanguage").value, 550)}`
    };
  }

  // "UTC+05:30" for the visitor's own clock, so the AI knows which time zone the moment is in
  const utcOffsetLabel = (date) => offsetLabel(-date.getTimezoneOffset());

  function offsetLabel(mins) {
    const sign = mins >= 0 ? "+" : "-";
    const abs = Math.abs(mins);
    return `UTC${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
  }

  // Prashna (horary): no birth details needed, the chart is cast for the moment of asking
  function buildPrashnaPrompt() {
    const place = clean($("pgPrashnaPlace"));
    const ask = clean(question);
    if (!place) return { error: "Please enter the city where you are right now.", focus: $("pgPrashnaPlace") };
    if (!ask) return { error: "Please type your question. Prashna Kundali answers one specific question.", focus: question };

    const topic = $("pgPrashnaTopic").value;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const h12 = now.getHours() % 12 || 12;
    const timeLabel = `${h12}:${mm} ${now.getHours() >= 12 ? "PM" : "AM"} (${hh}:${mm}, ${utcOffsetLabel(now)})`;

    const headings = (chart) => [
      "Direct Answer - yes, no or mixed, in 1 to 2 sentences, with the main chart reason. If it is not a yes or no question, answer it directly.",
      "Prashna Chart Snapshot - the Prashna Lagna, the Moon's sign and Nakshatra, and the relevant house and its lord.",
      "Relevant House - one bullet each for D1, D9 and D10 on what helps or blocks my question, one bullet for the Shadbala of the house lord, then one line with the combined conclusion.",
      "D60 Deity Insight - name the D60 (Shashtiamsa) deity of the Prashna Lagna and of the relevant house lord, and what each one indicates.",
      chart ? "Current Period - the Prashna Mahadasha and Antardasha marked running_today, with their dates. For each of the two planets, give its Shadbala percent, whether that makes its results strong or weak, and what it means for my question." : null,
      hasAlert(chart) ? ALERT_HEADING : null,
      "Timing - a likely range in days, weeks or months, and the chart reason for it.",
      "What To Do - 2 or 3 practical steps for this question. No expensive rituals or gemstones."
    ].filter(Boolean).map((h, i) => `${i + 1}. ${h}`).join("\n");

    return {
      chart: { date: todayIso(), time: `${hh}:${mm}`, placeInput: $("pgPrashnaPlace"), utcOffset: -now.getTimezoneOffset() / 60 },
      text: (chart) => `Act as an experienced Vedic astrologer skilled in Prashna (horary) astrology. Use the sidereal zodiac with Lahiri ayanamsa.

I do not know my birth details, so cast a Prashna Kundali for the moment of this question:
- Date: ${formatDate(todayIso())}
- Time: ${timeLabel}
- Place: ${placeLabel($("pgPrashnaPlace"))}
- Question is about: ${topic}
- My question: ${ask}
${chartText(chart, "The Prashna D1, D9, D10 and D60 charts, Shadbala and dasha")}
How to judge it:
${prashnaRules(topic)}
- The Lagna and its lord show me, and the relevant house and its lord show the matter I ask about. Check how the two lords and the Moon connect.
- Answer yes or no only if the D1 and at least one of D9 and D10 agree. Otherwise answer mixed. Read this only as a Prashna chart, not as my birth chart.${dashaRules(chart)}

Reply under these headings:
${headings(chart)}

${SUMMARY_RULES($("pgLanguage").value, 550)}`
    };
  }

  const scrollToStatus = () => {
    if (window.matchMedia("(max-width: 900px)").matches) {
      status.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const builders = { vastu: buildVastuPrompt, astro: buildAstroPrompt, prashna: buildPrashnaPrompt };
    const result = builders[mode]();

    if (result.error) {
      clearResult();
      errorEl.textContent = result.error;
      errorEl.hidden = false;
      result.focus.focus();
      return;
    }

    clearResult();
    let readyText = "Your prompt is ready. Copy it, or open it directly in an AI tool below.";

    if (result.chart) {
      const id = resultId;
      statusText.textContent = "Calculating your charts...";
      scrollToStatus();
      let chart = null;
      try {
        chart = await fetchCharts(result.chart);
      } catch (err) {
        console.warn("Charts not added:", err);
      }
      if (id !== resultId) return; // the visitor switched tabs or asked again meanwhile

      if (chart) readyText = `Your prompt is ready, with the D1, D9, D10 and D60 charts for ${chart.place.label}. Copy it, or open it directly in an AI tool below.`;
      else readyText = "Your prompt is ready, but the charts could not be added. Pick your place from the list and try again, or use the prompt as it is.";
      currentPrompt = result.text(chart);
    } else {
      currentPrompt = result.text;
    }

    trackEvent("ai_prompt_generated", { prompt_type: mode });
    status.classList.add("ready");
    statusText.textContent = readyText;
    openHint.textContent = idleHint;
    copyBtn.disabled = false;
    openLinks.hidden = false;
    copyLabel.textContent = "Copy Prompt";
    scrollToStatus();
  });

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(currentPrompt);
      return true;
    } catch (err) {
      // Older browsers / blocked clipboard permission
      const helper = document.createElement("textarea");
      helper.value = currentPrompt;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (err2) { ok = false; }
      helper.remove();
      return ok;
    }
  }

  let copyTimer;
  copyBtn.addEventListener("click", async () => {
    if (!currentPrompt) return;
    const copied = await copyPrompt();
    trackEvent("ai_prompt_copy", { prompt_type: mode, success: copied });
    copyLabel.textContent = copied ? "Copied!" : "Copy failed, please try again";
    copyBtn.classList.toggle("copied", copied);
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyLabel.textContent = "Copy Prompt";
      copyBtn.classList.remove("copied");
    }, 2200);
  });

  // ChatGPT and Claude accept the prompt in the link, so it arrives already typed in.
  // Gemini has no such link, so the prompt is copied and the visitor pastes it.
  const AI_TOOLS = {
    chatgpt: { name: "ChatGPT", url: (p) => `https://chatgpt.com/?q=${encodeURIComponent(p)}`, prefills: true },
    claude: { name: "Claude", url: (p) => `https://claude.ai/new?q=${encodeURIComponent(p)}`, prefills: true },
    gemini: { name: "Gemini", url: () => "https://gemini.google.com/app", prefills: false }
  };

  openLinks.querySelectorAll(".prompt-open-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const tool = AI_TOOLS[btn.dataset.ai];
      if (!tool || !currentPrompt) return;

      // Open first, inside the click, so pop-up blockers allow the new tab
      window.open(tool.url(currentPrompt), "_blank", "noopener");
      trackEvent("ai_tool_open", { tool: btn.dataset.ai, prompt_type: mode });

      // Phones and tablets have no Ctrl key, so describe the touch way of pasting there
      const onTouch = window.matchMedia("(pointer: coarse)").matches;
      const pasteHow = onTouch
        ? "tap and hold in the message box, then tap Paste"
        : "click the message box and press Ctrl+V";

      copyPrompt().then(copied => {
        if (tool.prefills) {
          openHint.textContent = `${tool.name} opened with your prompt filled in. If the box is empty, ${pasteHow}.`;
        } else {
          openHint.textContent = copied
            ? `${tool.name} opened and your prompt is copied. To paste it there, ${pasteHow}.`
            : `${tool.name} opened. Come back here, ${onTouch ? "tap" : "click"} Copy Prompt, then paste it there.`;
        }
      });
    });
  });
}

/* ==========================================================================
   FAQ Accordion
   ========================================================================== */
function initFaqAccordion() {
  const container = document.getElementById("faqContainer");
  if (!container || !FAQS_DATA) return;

  const arrowIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>`;

  container.innerHTML = FAQS_DATA.map((faq, idx) => `
    <div class="faq-item ${idx === 0 ? 'active' : ''}">
      <button class="faq-question">
        <span>${faq.q}</span>
        ${arrowIcon}
      </button>
      <div class="faq-answer">
        <p>${faq.a}</p>
      </div>
    </div>
  `).join("");

  container.querySelectorAll(".faq-question").forEach(qBtn => {
    qBtn.addEventListener("click", () => {
      const parent = qBtn.closest(".faq-item");
      const wasActive = parent.classList.contains("active");

      // Close all others
      container.querySelectorAll(".faq-item").forEach(item => item.classList.remove("active"));

      if (!wasActive) {
        parent.classList.add("active");
      }
    });
  });
}

/* ==========================================================================
   Floating WhatsApp Button
   ========================================================================== */
function initFloatingWhatsApp() {
  const floatingBtn = document.getElementById("floatingWhatsAppBtn");
  if (floatingBtn) {
    floatingBtn.addEventListener("click", () => {
      handleWhatsAppClick("Namaste Nitesh ji, I am on your website and would like to quickly connect regarding a consultation.");
    });
  }
}

/* ==========================================================================
   Home Page Blog Teaser Rendering
   ========================================================================== */
function initBlogPreview() {
  const container = document.getElementById("homeBlogGrid");
  if (!container || !BLOG_POSTS_DATA) return;

  container.innerHTML = BLOG_POSTS_DATA.slice(0, 3).map(post => `
    <article class="blog-card">
      <div class="blog-card-media">
        <img src="${post.image}" alt="${post.title}" loading="lazy" onerror="this.src='${post.fallbackImage || 'assets/vastu-it-building.jpg'}'">
        <span class="blog-card-tag">${post.categoryLabel}</span>
      </div>
      <div class="blog-card-content">
        <div class="blog-card-meta">
          <span>${post.readTime}</span>
          <span>•</span>
          <span>${post.date}</span>
        </div>
        <h3 class="blog-card-title">
          <a href="${post.mediumUrl}" target="_blank" rel="noopener noreferrer">${post.title}</a>
        </h3>
        <p class="blog-card-summary">${post.summary}</p>
        <div class="blog-card-actions">
          <a href="${post.mediumUrl}" target="_blank" rel="noopener noreferrer" class="blog-medium-link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"/>
            </svg>
            <span>Read on Medium</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </a>
          <a href="blog.html" class="btn btn-sm btn-outline">All Articles</a>
        </div>
      </div>
    </article>
  `).join("");
}

