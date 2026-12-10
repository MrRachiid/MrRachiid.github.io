/* ==========================================================================
   HR Beast — Minimal UI Controller (Games Grid + EN/FR/AR i18n)
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.HR_BEAST_DATA;
  if (!DATA) return;

  const STORAGE_KEY = "hr_beast_lang";
  const SUPPORTED_LANGS = ["en", "fr", "ar"];
  const PAGE = document.body.dataset.page || "home";

  let currentLang = getInitialLang();
  let toastTimer = null;

  function getInitialLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (_) {}
    return "en";
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}
  }

  function t(path) {
    const parts = path.split(".");
    let cur = DATA.i18n[currentLang] || DATA.i18n.en;
    for (const part of parts) {
      if (cur && Object.prototype.hasOwnProperty.call(cur, part)) {
        cur = cur[part];
      } else {
        return "";
      }
    }
    return cur;
  }

  function pick(localized) {
    if (localized == null) return "";
    if (typeof localized === "string") return localized;
    return localized[currentLang] || localized.en || "";
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3000);
  }

  function applyLanguage(lang) {
    if (!SUPPORTED_LANGS.includes(lang)) lang = "en";
    currentLang = lang;
    saveLang(lang);

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    document.title = PAGE === "privacy" ? t("privacyPageTitle") : t("pageTitle");
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta && PAGE === "home") {
      descMeta.setAttribute("content", t("pageDescription"));
    }

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.dataset.lang === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = t(el.dataset.i18n);
      if (typeof val === "string" && val.length > 0) el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const val = t(el.dataset.i18nPlaceholder);
      if (typeof val === "string" && val.length > 0) el.setAttribute("placeholder", val);
    });

    if (PAGE === "home") {
      renderGames();
      renderPrinciples();
      populateContactGamesSelect();
    }
  }

  function renderGames() {
    const container = document.getElementById("games-list");
    if (!container) return;

    container.innerHTML = DATA.games
      .map((game, idx) => {
        const title = pick(game.title);
        const imgSrc = game.image || game.featureGraphic || "";
        return `
          <article class="game-card">
            <a
              href="${escapeHtml(game.playUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              class="game-card-media"
              aria-label="${escapeHtml(title)} — ${escapeHtml(t("games.getOnPlay"))}"
            >
              <img
                src="${escapeHtml(imgSrc)}"
                alt="${escapeHtml(title)}"
                width="1024"
                height="500"
                fetchpriority="${idx === 0 ? "high" : "auto"}"
                decoding="async"
              />
            </a>
            <div class="game-card-bar">
              <h3 class="game-card-title">${escapeHtml(title)}</h3>
              <a
                href="${escapeHtml(game.playUrl)}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-primary btn-sm"
              >
                <svg class="icon-svg icon-sm" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="currentColor" d="M3.6 2.4c-.3.3-.5.8-.5 1.4v16.4c0 .6.2 1.1.5 1.4l.1.1 9.2-9.2v-.2L3.7 2.3l-.1.1zm12.3 12.4-3.1-3.1v-.2l3.1-3.1.1.1 3.7 2.1c1 .6 1 1.6 0 2.2l-3.7 2.1-.1-.1zm-3.1-2.9L4.7 20c.4.4 1 .4 1.7 0l9.5-5.4-3.1-2.7zm0-2.1 3.1-2.7L6.4 1.7c-.7-.4-1.3-.4-1.7 0l8.1 8.1z"/>
                </svg>
                <span>${escapeHtml(t("games.getOnPlay"))}</span>
              </a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderPrinciples() {
    const grid = document.getElementById("principles-grid");
    if (!grid) return;
    const items = t("about.principles");
    if (!Array.isArray(items)) return;

    grid.innerHTML = items
      .map(
        (item, idx) => `
        <article class="principle-card">
          <span class="principle-index">0${idx + 1}</span>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.desc)}</p>
        </article>
      `
      )
      .join("");
  }

  function populateContactGamesSelect() {
    const select = document.getElementById("contact-game");
    if (!select) return;
    const prev = select.value;
    const options = DATA.games
      .map((g) => {
        const title = pick(g.title);
        return `<option value="${escapeHtml(title)}">${escapeHtml(title)}</option>`;
      })
      .join("");
    select.innerHTML = `${options}<option value="General Inquiry">${escapeHtml(t("contact.generalOption") || "General Inquiry")}</option>`;
    if (prev) select.value = prev;
  }

  function initControls() {
    const yearEl = document.getElementById("footer-year");
    if (yearEl) yearEl.textContent = String(Math.max(DATA.studio.year, new Date().getFullYear()));

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
    });

    const toggle = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (toggle && drawer) {
      const close = () => {
        toggle.setAttribute("aria-expanded", "false");
        drawer.hidden = true;
      };
      toggle.addEventListener("click", () => {
        const open = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!open));
        drawer.hidden = open;
      });
      drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !drawer.hidden) close();
      });
    }

    document.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const val = btn.dataset.copy;
        if (!val) return;
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(val);
          } else {
            const ta = document.createElement("textarea");
            ta.value = val;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
          }
          const orig = t("contact.copy") || "Copy";
          btn.textContent = t("contact.copied") || "Copied";
          showToast(`${val} — ${btn.textContent}`);
          window.setTimeout(() => {
            btn.textContent = orig;
          }, 1800);
        } catch (_) {
          showToast(val);
        }
      });
    });

    const form = document.getElementById("support-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!form.reportValidity()) return;

        const name = (document.getElementById("contact-name")?.value || "").trim();
        const game = document.getElementById("contact-game")?.value || "Super Sweet Cafe";
        const message = (document.getElementById("contact-message")?.value || "").trim();

        const subject = `[HR Beast] ${game} — ${name}`;
        const body = `Name: ${name}\nGame: ${game}\n\n${message}`;
        window.location.href = `mailto:${DATA.studio.supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        showToast(t("contact.sentToast") || "Opening email client...");
      });
    }
  }

  initControls();
  applyLanguage(currentLang);
})();
