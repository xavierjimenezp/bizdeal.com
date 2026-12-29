(() => {
  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.querySelector(".hub-main-nav");
  const toast = document.querySelector("#toast");
  let toastTimer;

  function showToast(message) {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("show");
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3600);
  }

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const open = mainNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const grid = document.querySelector("#portfolio-grid");
  if (!grid) return;

  const controls = document.querySelector(".storefront-controls");
  const contactEmail = (controls && controls.dataset.contactEmail) || "hello@bizdeal.com";
  const searchInput = document.querySelector("#portfolio-search");
  const sortSelect = document.querySelector("#portfolio-sort");
  const clusterButtons = Array.from(document.querySelectorAll(".cluster-pill"));
  const shortlistFilterBtn = document.querySelector("#toggle-shortlist-only");
  const visibleCountEl = document.querySelector("#visible-count");
  const emptyState = document.querySelector("#empty-state");
  const resetBtn = document.querySelector("#reset-filters");

  const navShortlistCount = document.querySelector("#nav-shortlist-count");
  const filterShortlistCount = document.querySelector("#filter-shortlist-count");
  const shortlistTray = document.querySelector("#shortlist-tray");
  const trayCount = document.querySelector("#tray-count");
  const shortlistTags = document.querySelector("#shortlist-tags");
  const clearShortlistBtn = document.querySelector("#clear-shortlist");
  const shortlistInquireLink = document.querySelector("#shortlist-inquire-link");
  const bundleButtons = Array.from(document.querySelectorAll("[data-bundle-domains]"));

  const cards = Array.from(grid.querySelectorAll(".domain-card"));
  const shortlist = new Set();

  let activeCluster = "all";
  let activeQuery = "";
  let activeSort = "priority";
  let shortlistOnly = false;

  function updateShortlistUI() {
    const selected = Array.from(shortlist);
    const count = selected.length;
    if (navShortlistCount) navShortlistCount.textContent = String(count);
    if (filterShortlistCount) filterShortlistCount.textContent = String(count);
    if (trayCount) trayCount.textContent = String(count);

    cards.forEach((card) => {
      const domain = card.dataset.domain;
      const added = shortlist.has(domain);
      card.classList.toggle("is-shortlisted", added);
      const btn = card.querySelector("[data-shortlist-domain]");
      if (btn) {
        btn.classList.toggle("is-added", added);
        btn.setAttribute("aria-pressed", String(added));
        btn.textContent = added ? "✓ Shortlisted" : "+ Shortlist";
      }
    });

    if (shortlistTray && shortlistTags && shortlistInquireLink) {
      shortlistTray.hidden = count === 0;
      shortlistTags.replaceChildren();
      selected.forEach((domain) => {
        const tag = document.createElement("span");
        tag.className = "shortlist-tag";
        tag.textContent = domain;
        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.setAttribute("aria-label", `Remove ${domain} from shortlist`);
        removeBtn.textContent = "×";
        removeBtn.addEventListener("click", () => {
          shortlist.delete(domain);
          updateShortlistUI();
          applyFilters();
        });
        tag.append(removeBtn);
        shortlistTags.append(tag);
      });

      const subject = encodeURIComponent(
        count === 1
          ? `${selected[0]} acquisition inquiry`
          : `Portfolio bundle inquiry (${count} domains)`
      );
      const body = encodeURIComponent(
        `Hello,\n\nI am interested in acquiring the following domain(s) from the bizdeal.com portfolio:\n\n- ${selected.join("\n- ")}\n\nPlease share pricing and transfer details.\n`
      );
      shortlistInquireLink.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
    }
  }

  function applyFilters() {
    const query = activeQuery.trim().toLowerCase();
    const sorted = [...cards].sort((a, b) => {
      if (activeSort === "alpha") {
        return a.dataset.domain.localeCompare(b.dataset.domain);
      }
      if (activeSort === "cluster") {
        const cmp = a.dataset.cluster.localeCompare(b.dataset.cluster);
        if (cmp !== 0) return cmp;
      }
      return Number(a.dataset.priority) - Number(b.dataset.priority);
    });

    let visible = 0;
    sorted.forEach((card) => {
      const matchesCluster = activeCluster === "all" || card.dataset.cluster === activeCluster;
      const matchesQuery = !query || card.dataset.search.includes(query);
      const matchesShortlist = !shortlistOnly || shortlist.has(card.dataset.domain);
      const show = matchesCluster && matchesQuery && matchesShortlist;
      card.hidden = !show;
      if (show) visible += 1;
      grid.append(card);
    });

    if (visibleCountEl) visibleCountEl.textContent = String(visible);
    if (emptyState) emptyState.hidden = visible > 0;
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      activeQuery = searchInput.value;
      applyFilters();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      activeSort = sortSelect.value;
      applyFilters();
    });
  }

  clusterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCluster = btn.dataset.cluster || "all";
      clusterButtons.forEach((item) => item.classList.toggle("is-active", item === btn));
      applyFilters();
    });
  });

  if (shortlistFilterBtn) {
    shortlistFilterBtn.addEventListener("click", () => {
      shortlistOnly = !shortlistOnly;
      shortlistFilterBtn.setAttribute("aria-pressed", String(shortlistOnly));
      applyFilters();
    });
  }

  grid.addEventListener("click", (event) => {
    const toggleBtn = event.target.closest("[data-shortlist-domain]");
    if (!toggleBtn) return;
    const domain = toggleBtn.dataset.shortlistDomain;
    if (shortlist.has(domain)) {
      shortlist.delete(domain);
      showToast(`Removed ${domain} from shortlist.`);
    } else {
      shortlist.add(domain);
      showToast(`Added ${domain} to your acquisition shortlist.`);
    }
    updateShortlistUI();
    applyFilters();
  });

  bundleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const domains = (btn.dataset.bundleDomains || "").split(",").filter(Boolean);
      domains.forEach((domain) => shortlist.add(domain));
      updateShortlistUI();
      applyFilters();
      showToast(`${btn.dataset.bundleName} (${domains.length} domains) added to shortlist.`);
    });
  });

  if (clearShortlistBtn) {
    clearShortlistBtn.addEventListener("click", () => {
      shortlist.clear();
      shortlistOnly = false;
      if (shortlistFilterBtn) shortlistFilterBtn.setAttribute("aria-pressed", "false");
      updateShortlistUI();
      applyFilters();
      showToast("Shortlist cleared.");
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      activeCluster = "all";
      activeQuery = "";
      activeSort = "priority";
      shortlistOnly = false;
      if (searchInput) searchInput.value = "";
      if (sortSelect) sortSelect.value = "priority";
      if (shortlistFilterBtn) shortlistFilterBtn.setAttribute("aria-pressed", "false");
      clusterButtons.forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.cluster === "all");
      });
      applyFilters();
    });
  }

  updateShortlistUI();
  applyFilters();
})();
