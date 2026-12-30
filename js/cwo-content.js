(() => {
  "use strict";

  const safeHttps = value => {
    if (typeof value !== "string") return "";
    try {
      const url = new URL(value, window.location.origin);
      return url.protocol === "https:" && url.origin !== "null" ? url.href : "";
    } catch (_) {
      return "";
    }
  };

  const localAsset = value => {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value, window.location.origin);
      if ((url.origin !== window.location.origin && url.origin !== "https://cwo.pages.dev") || !/\.(?:png|jpe?g|webp|svg)$/i.test(url.pathname)) return "";
      return url.href;
    } catch (_) {
      return "";
    }
  };

  const setText = (node, value) => {
    if (node && typeof value === "string" && value.trim()) node.textContent = value;
  };

  const insertLogo = (card, path, alt, className) => {
    const source = localAsset(path);
    if (!source || !card) return;
    let image = card.querySelector("img." + className);
    if (!image) {
      image = document.createElement("img");
      image.className = className;
      const label = card.querySelector(".division-mark, .partner-mark");
      if (label) card.insertBefore(image, label);
      else card.insertBefore(image, card.firstChild);
    }
    image.src = source;
    image.alt = alt || "Cyber World Organization";
    image.loading = "lazy";
    image.decoding = "async";
    const mark = card.querySelector(".division-mark, .partner-mark");
    if (mark) mark.hidden = true;
    card.querySelectorAll("img." + className).forEach((node, index) => {
      if (index > 0) node.remove();
    });
  };

  function hydrateDivisions(items) {
    if (!Array.isArray(items)) return;
    const cards = Array.from(document.querySelectorAll(".division-card[data-directory-open]"));
    const bySlug = new Map(items.map(item => [String(item.slug || ""), item]));
    cards.forEach(card => {
      const item = bySlug.get(card.dataset.directoryOpen);
      if (!item) return;
      setText(card.querySelector("small"), item.display_order
        ? String(item.display_order).padStart(2, "0") + " / " + String(item.focus || "CWO").toUpperCase()
        : String(item.focus || "CWO").toUpperCase());
      setText(card.querySelector("strong"), item.name);
      setText(card.querySelector("span:not(.division-mark)"), item.description);
      insertLogo(card, item.logo_path, item.name + " logo", "division-db-logo");
    });
  }

  function hydrateLearningPaths(items) {
    if (!Array.isArray(items)) return;
    const cards = Array.from(document.querySelectorAll(".learning-path-strip > button"));
    items.forEach((item, index) => {
      const card = cards[index];
      if (!card) return;
      setText(card.querySelector("small"), String(item.category || "LEARN").toUpperCase());
      setText(card.querySelector("strong"), item.title);
      setText(card.querySelector("span"), item.description);
      card.dataset.directoryOpen = "services";
    });
  }

  function hydratePartners(items) {
    if (!Array.isArray(items)) return;
    const cards = Array.from(document.querySelectorAll(".partner-card"));
    const bySlug = new Map(items.map(item => [String(item.slug || ""), item]));
    cards.forEach(card => {
      const href = card.getAttribute("href") || "";
      const nameText = card.querySelector("strong")?.textContent?.toLowerCase() || "";
      const slug = nameText.includes("aicte") ? "aicte"
        : nameText.includes("msme") ? "msme"
        : nameText.includes("startup") ? "startup-india"
        : nameText.includes("ncs") ? "ncs" : "";
      const item = bySlug.get(slug);
      if (!item) return;
      setText(card.querySelector("strong"), item.name);
      setText(card.querySelector("small"), item.description || "CWO network");
      const officialUrl = safeHttps(item.website_url);
      if (officialUrl) {
        card.href = officialUrl;
        card.target = "_blank";
        card.rel = "noopener noreferrer";
      } else if (!safeHttps(href)) {
        card.removeAttribute("href");
      }
      insertLogo(card, item.logo_path, item.name + " logo", "partner-db-logo");
    });
  }

  function hydrateSocialLinks(items) {
    const host = document.getElementById("social-links");
    if (!host || !Array.isArray(items)) return;
    if (!items.length) {
      host.replaceChildren();
      const note = document.createElement("span");
      note.className = "social-pending";
      note.textContent = "Official social links will be added after verification.";
      host.append(note);
      return;
    }
    const fragment = document.createDocumentFragment();
    items.forEach(item => {
      const url = safeHttps(item.url);
      if (!url) return;
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = item.label || item.platform || "CWO";
      fragment.append(link);
    });
    host.replaceChildren(fragment);
  }

  async function loadCwoContent() {
    try {
      const response = await fetch("/api/content", {
        method: "GET",
        headers: { Accept: "application/json" },
        credentials: "same-origin",
        cache: "no-store"
      });
      if (!response.ok) throw new Error("CWO content API is not available yet.");
      const payload = await response.json();
      if (!payload || payload.ok !== true || !payload.data) throw new Error("Invalid CWO content response.");

      window.CWO_CONTENT = payload.data;
      window.CWO_CONTENT_STATUS = { ok: true, database: payload.database, generatedAt: payload.generated_at || null };

      hydrateDivisions(payload.data.divisions);
      hydrateLearningPaths(payload.data.learning_paths);
      hydratePartners(payload.data.partners);
      hydrateSocialLinks(payload.data.social_links);

      window.dispatchEvent(new CustomEvent("cwo:content-ready", { detail: { source: "d1" } }));
      document.documentElement.dataset.cwoContent = "connected";
    } catch (error) {
      window.CWO_CONTENT = window.CWO_CONTENT || { events: [], admins: [], social_links: [] };
      window.CWO_CONTENT_STATUS = { ok: false, database: "not-ready" };
      document.documentElement.dataset.cwoContent = "fallback";
      // Static scenes and navigation remain available until the D1 binding is configured.
      console.info("CWO public database is not active yet; using the built-in site content.", error);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadCwoContent, { once: true });
  } else {
    loadCwoContent();
  }
})();
