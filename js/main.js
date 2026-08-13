/* NRC — interactions */

// ── Scroll reveal ─────────────────────────────
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// section furniture animates on the same observer
document
  .querySelectorAll(".sec-tag, .section-head h2, .rail-rule")
  .forEach((el) => io.observe(el));

// progress bars fill when their row comes into view
document.querySelectorAll(".prog").forEach((el) => io.observe(el));

// ── Live board clock (Lagos time, WAT) ────────
const clockEl = document.getElementById("board-clock");
const clockFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});
function tick() {
  if (clockEl) clockEl.textContent = clockFmt.format(new Date()) + " WAT";
}
tick();
setInterval(tick, 1000);

// ── Booking widget ────────────────────────────
const dateInput = document.getElementById("bk-date");
const todayISO = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
if (dateInput) {
  dateInput.value = todayISO;
  dateInput.min = todayISO;
}

/* Custom dropdowns.
   The native <select> stays in the DOM — hidden — so the form keeps its
   semantics and existing code can still read .value. Everything visible is
   rebuilt so the menus match the rest of the interface. */
let openControl = null;

function closeOpenControl() {
  if (!openControl) return;
  openControl.field.classList.remove("cs-open");
  openControl.trigger.setAttribute("aria-expanded", "false");
  openControl = null;
}

document.addEventListener("click", (e) => {
  if (!e.target.closest(".bk-field")) closeOpenControl();
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && openControl) {
    const t = openControl.trigger;
    closeOpenControl();
    t.focus();
  }
});

function buildSelect(select) {
  const field = select.closest(".bk-field");
  const wrap = select.closest(".bk-input");
  select.classList.add("cs-native");
  select.tabIndex = -1;

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "cs-btn";
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  const label = field.querySelector("label");
  if (label) trigger.setAttribute("aria-label", label.textContent.trim());
  wrap.appendChild(trigger);

  const panel = document.createElement("div");
  panel.className = "cs-panel";
  panel.setAttribute("role", "listbox");
  field.appendChild(panel);

  const opts = [...select.options].map((opt) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "cs-opt";
    b.setAttribute("role", "option");
    b.textContent = opt.text;
    b.addEventListener("click", () => {
      select.value = opt.value;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      closeOpenControl();
      trigger.focus();
    });
    panel.appendChild(b);
    return b;
  });

  function sync() {
    trigger.textContent = select.options[select.selectedIndex]?.text ?? "";
    opts.forEach((b, i) => {
      const on = i === select.selectedIndex;
      b.classList.toggle("cs-sel", on);
      b.setAttribute("aria-selected", String(on));
    });
  }
  select.addEventListener("change", sync);
  sync();

  function open() {
    closeOpenControl();
    // flip the panel if it would run past the card's right edge
    const room = innerWidth - field.getBoundingClientRect().left;
    panel.classList.toggle("cs-right", room < 290);
    field.classList.add("cs-open");
    trigger.setAttribute("aria-expanded", "true");
    openControl = { field, trigger };
    opts[select.selectedIndex]?.scrollIntoView({ block: "nearest" });
  }

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    field.classList.contains("cs-open") ? closeOpenControl() : open();
  });
  trigger.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!field.classList.contains("cs-open")) open();
      opts[select.selectedIndex]?.focus();
    }
  });
  panel.addEventListener("keydown", (e) => {
    const i = opts.indexOf(document.activeElement);
    if (i < 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      opts[Math.min(i + 1, opts.length - 1)].focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (i === 0) trigger.focus();
      else opts[i - 1].focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      opts[0].focus();
    } else if (e.key === "End") {
      e.preventDefault();
      opts[opts.length - 1].focus();
    }
  });
}

document.querySelectorAll(".bk-input select").forEach(buildSelect);

/* Date picker — a month grid rather than the browser's native control. */
function buildCalendar(input) {
  const field = input.closest(".bk-field");
  const wrap = input.closest(".bk-input");
  input.classList.add("cs-native");
  input.tabIndex = -1;

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "cs-btn";
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-label", "Travel date");
  wrap.appendChild(trigger);

  const panel = document.createElement("div");
  panel.className = "cs-panel cal-panel";
  field.appendChild(panel);

  const CHEV = (d) =>
    `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${
      d < 0 ? "M10 3.5 5.5 8l4.5 4.5" : "M6 3.5 10.5 8 6 12.5"
    }"/></svg>`;

  panel.innerHTML =
    `<div class="cal-head">
       <button type="button" class="cal-nav" data-dir="-1" aria-label="Previous month">${CHEV(-1)}</button>
       <span class="cal-title"></span>
       <button type="button" class="cal-nav" data-dir="1" aria-label="Next month">${CHEV(1)}</button>
     </div>
     <div class="cal-dow"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>
     <div class="cal-grid"></div>`;

  const title = panel.querySelector(".cal-title");
  const grid = panel.querySelector(".cal-grid");
  const prevBtn = panel.querySelector('[data-dir="-1"]');

  const min = new Date(todayISO + "T00:00:00");
  const parse = (v) => new Date((v || todayISO) + "T00:00:00");
  let view = parse(input.value);
  view = new Date(view.getFullYear(), view.getMonth(), 1);

  const fmtLong = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const fmtMonth = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });
  const iso = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  function render() {
    title.textContent = fmtMonth.format(view);
    // never let the user page back before today's month
    prevBtn.disabled =
      view.getFullYear() === min.getFullYear() && view.getMonth() === min.getMonth();

    grid.innerHTML = "";
    const first = new Date(view.getFullYear(), view.getMonth(), 1);
    const lead = (first.getDay() + 6) % 7; // weeks start Monday
    const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    const selected = input.value;

    for (let i = 0; i < lead; i++) {
      const b = document.createElement("span");
      b.className = "cal-day cal-empty";
      grid.appendChild(b);
    }
    for (let d = 1; d <= days; d++) {
      const date = new Date(view.getFullYear(), view.getMonth(), d);
      const key = iso(date);
      const b = document.createElement("button");
      b.type = "button";
      b.className = "cal-day";
      b.textContent = d;
      if (key === todayISO) b.classList.add("cal-today");
      if (key === selected) b.classList.add("cal-sel");
      if (date < min) b.disabled = true;
      b.addEventListener("click", () => {
        input.value = key;
        input.dispatchEvent(new Event("change", { bubbles: true }));
        sync();
        closeOpenControl();
        trigger.focus();
      });
      grid.appendChild(b);
    }
  }

  function sync() {
    trigger.textContent = fmtLong.format(parse(input.value));
    render();
  }

  panel.querySelectorAll(".cal-nav").forEach((btn) =>
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      view = new Date(view.getFullYear(), view.getMonth() + Number(btn.dataset.dir), 1);
      render();
    })
  );

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    if (field.classList.contains("cs-open")) {
      closeOpenControl();
      return;
    }
    closeOpenControl();
    view = parse(input.value);
    view = new Date(view.getFullYear(), view.getMonth(), 1);
    render();
    const room = innerWidth - field.getBoundingClientRect().left;
    panel.classList.toggle("cs-right", room < 300);
    field.classList.add("cs-open");
    trigger.setAttribute("aria-expanded", "true");
    openControl = { field, trigger };
  });

  sync();
}

if (dateInput) buildCalendar(dateInput);

const swapBtn = document.querySelector(".bk-swap");
if (swapBtn) {
  swapBtn.addEventListener("click", () => {
    const from = document.getElementById("bk-from");
    const to = document.getElementById("bk-to");
    const a = from.value;
    from.value = to.value;
    to.value = a;
    // let the custom triggers pick up the new values
    from.dispatchEvent(new Event("change", { bubbles: true }));
    to.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

document.getElementById("booking-card")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const btn = e.target.querySelector(".bk-submit");
  const label = btn.querySelector("span");
  const original = label.textContent;
  label.textContent = "Searching…";
  btn.disabled = true;
  setTimeout(() => {
    label.textContent = original;
    btn.disabled = false;
    document.getElementById("departures")?.scrollIntoView({ behavior: "smooth" });
  }, 900);
});

// Service tabs — Passenger / Excursion / Freight, matching NRC's service lines
const bkTabs = [...document.querySelectorAll(".bk-tab")];
bkTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    bkTabs.forEach((t) => {
      t.classList.remove("is-on");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("is-on");
    tab.setAttribute("aria-selected", "true");
  });
});

// ── Nav: bare on landing, glass once the page moves ──
const navWrap = document.querySelector(".nav-wrap");
addEventListener("scroll", () => {
  navWrap.classList.toggle("scrolled", scrollY > 24);
}, { passive: true });

// ── Hero slideshow ────────────────────────────
const slides = [...document.querySelectorAll(".slide")];
const dots = [...document.querySelectorAll(".hero-dots .dot")];
const placeEl = document.getElementById("slide-place");
const HOLD = 6000;
let current = 0;
let timer = null;

function showSlide(next) {
  if (next === current) return;
  slides[current].classList.remove("is-on");
  dots[current]?.classList.remove("is-on");
  current = next;
  slides[current].classList.add("is-on");
  dots[current]?.classList.add("is-on");

  // swap the caption at the midpoint of the picture crossfade so the two
  // changes read as one movement
  if (placeEl) {
    placeEl.classList.add("fade");
    setTimeout(() => {
      placeEl.textContent = slides[current].dataset.place;
      placeEl.classList.remove("fade");
    }, 520);
  }
}

function startSlides() {
  stopSlides();
  timer = setInterval(() => showSlide((current + 1) % slides.length), HOLD);
}
function stopSlides() {
  if (timer) clearInterval(timer);
  timer = null;
}

if (slides.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  startSlides();
  dots.forEach((dot, i) =>
    dot.addEventListener("click", () => {
      showSlide(i);
      startSlides(); // restart the dwell so a manual pick gets its full turn
    })
  );
  // don't burn cycles animating a hero nobody is looking at
  document.addEventListener("visibilitychange", () =>
    document.hidden ? stopSlides() : startSlides()
  );
}

// ── Nav dropdowns ─────────────────────────────
// Hover is handled in CSS; this adds click/keyboard access so the menus
// are reachable without a pointer.
document.querySelectorAll(".has-menu").forEach((item) => {
  const trigger = item.querySelector(".nav-top");
  const panel = item.querySelector(".drop");
  if (!trigger || !panel) return;

  const close = () => {
    item.classList.remove("open");
    trigger.setAttribute("aria-expanded", "false");
  };
  const open = () => {
    document.querySelectorAll(".has-menu.open").forEach((other) => {
      if (other !== item) {
        other.classList.remove("open");
        other.querySelector(".nav-top")?.setAttribute("aria-expanded", "false");
      }
    });
    item.classList.add("open");
    trigger.setAttribute("aria-expanded", "true");
  };

  trigger.addEventListener("click", (e) => {
    e.preventDefault();
    item.classList.contains("open") ? close() : open();
  });
  panel.addEventListener("click", (e) => {
    if (e.target.closest("a")) close();
  });
  item.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      close();
      trigger.focus();
    }
  });
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".has-menu")) {
    document.querySelectorAll(".has-menu.open").forEach((item) => {
      item.classList.remove("open");
      item.querySelector(".nav-top")?.setAttribute("aria-expanded", "false");
    });
  }
});

// ── Mobile menu ───────────────────────────────
const burger = document.querySelector(".nav-burger");
const mobileMenu = document.getElementById("mobile-menu");
function setMenu(open) {
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  mobileMenu.hidden = !open;
}
burger?.addEventListener("click", () => {
  setMenu(burger.getAttribute("aria-expanded") !== "true");
});
mobileMenu?.addEventListener("click", (e) => {
  if (e.target.closest("a")) setMenu(false);
});

// Expandable groups inside the mobile menu, mirroring the desktop dropdowns
document.querySelectorAll(".mm-group").forEach((group) => {
  const top = group.querySelector(".mm-top");
  top?.addEventListener("click", () => {
    const open = group.classList.contains("is-open");
    document.querySelectorAll(".mm-group.is-open").forEach((other) => {
      other.classList.remove("is-open");
      other.querySelector(".mm-top")?.setAttribute("aria-expanded", "false");
    });
    if (!open) {
      group.classList.add("is-open");
      top.setAttribute("aria-expanded", "true");
    }
  });
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    burger.focus();
  }
});
// The burger is hidden above 1080px, so close the menu rather than
// stranding it open with no visible way to dismiss it.
matchMedia("(min-width:1081px)").addEventListener("change", (e) => {
  if (e.matches) setMenu(false);
});

// ── Credibility strip counters ────────────────
const nf = new Intl.NumberFormat("en-NG");
const countIO = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      countIO.unobserve(el);
      const target = parseInt(el.dataset.count, 10);
      // a year is not a quantity — never group it with a thousands separator
      const render = (v) => (el.hasAttribute("data-plain") ? String(v) : nf.format(v));
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        el.textContent = render(target);
        return;
      }
      const dur = 1500;
      const t0 = performance.now();
      (function step(t) {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = render(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  },
  { threshold: 0.6 }
);
document.querySelectorAll("[data-count]").forEach((el) => countIO.observe(el));

// ── Network: travel today / being built ───────
// Switching the panel also re-lights the map, so the diagram always shows
// whichever set of lines the reader is looking at.
const netMap = document.querySelector(".net-map");
const netTabs = [...document.querySelectorAll(".net-tab")];
const netViews = [...document.querySelectorAll(".net-view")];

if (netMap) netMap.classList.add("show-live");

netTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const view = tab.dataset.view;
    netTabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle("is-on", on);
      t.setAttribute("aria-selected", String(on));
    });
    netViews.forEach((v) => v.classList.toggle("is-on", v.dataset.view === view));
    netMap?.classList.toggle("show-live", view === "live");
    netMap?.classList.toggle("show-build", view === "build");
  });
});

// ── FAQ accordion ─────────────────────────────
// One panel open at a time, so the column never becomes a wall of text.
document.querySelectorAll(".faq-item").forEach((item) => {
  const btn = item.querySelector(".faq-q");
  btn.addEventListener("click", () => {
    const isOpen = item.classList.contains("is-open");
    document.querySelectorAll(".faq-item.is-open").forEach((other) => {
      other.classList.remove("is-open");
      other.querySelector(".faq-q").setAttribute("aria-expanded", "false");
    });
    if (!isOpen) {
      item.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
    }
  });
});

// ── Station finder ────────────────────────────
const stationCards = [...document.querySelectorAll(".st-card")];
const stationFilter = document.getElementById("station-filter");
const stationTabs = [...document.querySelectorAll(".st-tab")];
const stationEmpty = document.querySelector(".station-empty");
let activeLine = "all";

function applyStationFilter() {
  const q = (stationFilter?.value || "").trim().toLowerCase();
  let shown = 0;
  stationCards.forEach((card) => {
    const matchesLine = activeLine === "all" || card.dataset.line === activeLine;
    const matchesText = !q || card.textContent.toLowerCase().includes(q);
    const visible = matchesLine && matchesText;
    card.hidden = !visible;
    if (visible) shown++;
  });
  if (stationEmpty) stationEmpty.hidden = shown > 0;
}

stationFilter?.addEventListener("input", applyStationFilter);
stationTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    stationTabs.forEach((t) => {
      t.classList.remove("is-on");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("is-on");
    tab.setAttribute("aria-selected", "true");
    activeLine = tab.dataset.line;
    applyStationFilter();
  });
});
