(() => {
  "use strict";
  // Aggregate-only visit and article-open counts. No external script, cookies,
  // local storage, raw URLs, search queries, persistent IDs or scroll tracking.
  // GoatCounter's documented browser /count endpoint:
  // https://www.goatcounter.com/help/pixel
  if (location.origin !== "https://nuvano.github.io" ||
      !["/lab-notes/", "/lab-notes/index.html"].includes(location.pathname) ||
      navigator.globalPrivacyControl === true ||
      ["1", "yes"].includes(navigator.doNotTrack) ||
      ["1", "yes"].includes(window.doNotTrack)) return;

  const endpoint = "https://nuvano-lab-notes.goatcounter.com/count";
  const titles = {
    "bonsai-reasoning-budget": "Bonsai reasoning budget",
    "bonsai-reproducibility": "Bonsai reproducibility",
    "passing-test": "When a passing test isn't a working feature",
    "rgb-real-time": "Real-time RGB control",
    "rgb-settings": "Changing an RGB setting",
    "dm20-brightness": "Microphone brightness",
    "usb-compatibility": "Matching USB IDs",
    "beat-dispatch": "Beat detection and dispatch",
    "aj52": "AJ52 mouse",
    "ene": "TeamGroup ENE memory",
    "msi": "MSI case and cooler"
  };
  // Only broad, named public sources; never send arbitrary hosts, paths,
  // fragments, query strings or the referrer of article clicks.
  function referral() {
    if (!document.referrer) return "";
    try {
      const u = new URL(document.referrer);
      if (u.origin === location.origin || !["http:", "https:"].includes(u.protocol)) return "";
      const h = u.hostname.toLowerCase();
      const matches = domain => h === domain || h.endsWith("." + domain);
      if (["google.com", "google.ca", "google.co.uk", "google.de", "google.fr"].some(matches)) return "Google";
      if (matches("bing.com")) return "Bing";
      if (matches("duckduckgo.com")) return "DuckDuckGo";
      if (h === "search.brave.com") return "Brave Search";
      if (matches("reddit.com")) return "Reddit";
      if (matches("github.com")) return "GitHub";
      if (h === "news.ycombinator.com") return "Hacker News";
      return "Other external source";
    } catch { return ""; }
  }
  function count(path, title, event, referrer = "") {
    const u = new URL(endpoint);
    u.searchParams.set("p", path);
    u.searchParams.set("t", title);
    u.searchParams.set("e", event ? "1" : "0");
    if (referrer) u.searchParams.set("r", referrer);
    // Omit browser referrer, cross-site credentials and cache reuse.
    // Failure or blocking must not affect the site's normal navigation.
    try {
      void fetch(u.toString(), {
        method: "GET", mode: "no-cors", credentials: "omit",
        referrerPolicy: "no-referrer", cache: "no-store", keepalive: true
      }).catch(() => {});
    } catch {}
  }
  const selected = new Set();
  function article(hash) {
    const id = hash.startsWith("#") ? hash.slice(1) : "";
    if (!Object.hasOwn(titles, id) || selected.has(id)) return;
    selected.add(id); // At most once per article per document, in memory.
    count("article-open-" + id, titles[id], true);
  }
  let started = false;
  function start() {
    if (started || document.visibilityState !== "visible") return;
    started = true;
    count("/lab-notes/", "Nuvano Lab Notes", false, referral());
    article(location.hash);
    document.addEventListener("click", e => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (a) article(a.getAttribute("href"));
    });
    window.addEventListener("hashchange", () => article(location.hash));
  }
  if (document.visibilityState === "visible") start();
  else document.addEventListener("visibilitychange", start);
})();
