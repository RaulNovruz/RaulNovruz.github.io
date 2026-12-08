(() => {
  "use strict";

  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.innerHTML = `<footer class="site-footer">
      <span>© 2026 RAUL NOVRUZ · SITE 1101</span>
      <div class="footer-links">
        <a href="https://www.linkedin.com/in/raul-novruz-097a8729b/" target="_blank" rel="noopener noreferrer">LINKEDIN ↗</a>
        <a href="https://github.com/RaulNovruz/RaulNovruz.github.io" target="_blank" rel="noopener noreferrer">GITHUB ↗</a>
        <a href="index.html">RETURN TO SURFACE ↑</a>
      </div>
    </footer>`;
  }

  document.querySelectorAll(".profile-porthole .porthole-photo").forEach((image) => {
    const showFallback = () => {
      image.hidden = true;
      const fallback = image.parentElement.querySelector(".porthole-fallback");
      if (fallback) fallback.hidden = false;
    };
    image.addEventListener("error", showFallback, { once: true });
    if (image.complete && image.naturalWidth === 0) showFallback();
  });

  const anchor = document.getElementById("anchor-drop");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.addEventListener("click", (event) => {
    const closeButton = event.target.closest("[data-modal-close]");
    if (closeButton) {
      const dialog = closeButton.closest("dialog");
      if (dialog && dialog.open) dialog.close();
      return;
    }

    const link = event.target.closest("a");
    if (!link || !anchor || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        link.target === "_blank" || link.hasAttribute("download")) return;

    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    const sameDocument = url.pathname === window.location.pathname &&
      url.search === window.location.search;

    event.preventDefault();
    const linkBounds = link.getBoundingClientRect();
    anchor.style.left = `${linkBounds.left + linkBounds.width / 2}px`;
    anchor.classList.remove("dropping");
    void anchor.offsetWidth;
    anchor.classList.add("dropping");
    window.setTimeout(() => {
      if (sameDocument) {
        const targetId = url.hash ? decodeURIComponent(url.hash.slice(1)) : "surface";
        const target = document.getElementById(targetId);
        if (target) target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
        else if (url.hash) window.location.assign(url.href);
        else window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
      } else {
        window.location.assign(url.href);
      }
    }, reducedMotion ? 30 : 600);
  });

  document.addEventListener("click", (event) => {
    const dialog = document.getElementById("field-card");
    if (dialog && event.target === dialog) dialog.close();
  });
})();
