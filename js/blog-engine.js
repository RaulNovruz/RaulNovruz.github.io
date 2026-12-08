(() => {
  "use strict";

  const filters = [...document.querySelectorAll("[data-blog-filter]")];
  const entries = [...document.querySelectorAll(".logbook-card[data-category]")];
  const filterStatus = document.getElementById("blog-filter-status");

  function showCategory(category) {
    let visibleCount = 0;
    entries.forEach((entry) => {
      const visible = category === "all" || entry.dataset.category === category;
      entry.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    filters.forEach((filter) => {
      const selected = filter.dataset.blogFilter === category;
      filter.classList.toggle("active", selected);
      filter.setAttribute("aria-pressed", String(selected));
    });
    if (filterStatus) {
      filterStatus.textContent = category === "all"
        ? `Showing all ${visibleCount} entries.`
        : `Showing ${visibleCount} ${visibleCount === 1 ? "entry" : "entries"}.`;
    }
  }

  filters.forEach((filter) => {
    filter.addEventListener("click", () => showCategory(filter.dataset.blogFilter));
  });

  document.querySelectorAll("[data-open-entry]").forEach((button) => {
    button.addEventListener("click", () => {
      const dialog = document.getElementById(button.dataset.openEntry);
      if (dialog && !dialog.open) dialog.showModal();
    });
  });

  showCategory("all");
})();
