(() => {
  "use strict";
  const input = document.getElementById("search");
  const cards = Array.from(document.querySelectorAll(".card"));
  const count = document.getElementById("count");
  const empty = document.getElementById("noresults");
  let fullText = {}, loading, failed = false, ready = false;
  function render() {
    const terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let hits = 0;
    for (const card of cards) {
      const hay = (card.dataset.search + " " + card.textContent + " " + (fullText[card.id] || "")).toLowerCase();
      const visible = terms.every(term => hay.includes(term));
      card.classList.toggle("hidden", !visible);
      if (visible) hits++;
    }
    count.textContent = hits + (hits === 1 ? " article" : " articles");
    empty.style.display = hits ? "none" : "block";
    empty.textContent = !ready && !failed && terms.length ? "Searching full article text…" : failed ? "No matching summaries. Full-text search is temporarily unavailable." : "No matching notes. Try another topic or hardware identifier.";
  }
  input.addEventListener("input", () => {
    render();
    if (input.value.trim() && !loading) {
      failed = false;
      loading = fetch("search-index.json", {credentials:"same-origin"})
        .then(response => { if (!response.ok) throw new Error("Search index unavailable"); return response.json(); })
        .then(data => { fullText = data; ready = true; render(); })
        .catch(() => { loading = undefined; failed = true; render(); });
    }
  });
})();
