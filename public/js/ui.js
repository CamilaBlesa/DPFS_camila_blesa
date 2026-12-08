/* Progressive enhancement UI helpers: responsive popover navbar, password unmask & delete confirm */

if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
}

(() => {
  const header = document.querySelector(".site-header");
  const inner = header?.querySelector(".header-inner");
  const menu = header?.querySelector(".site-menu");

  if (header && inner && menu) {
    let lastCollapsedWidth = 0;

    const updateNavLayout = () => {
      const wasWide = header.classList.contains("is-wide");
      const currentWidth = header.clientWidth;

      if (!wasWide && currentWidth <= lastCollapsedWidth) {
        return;
      }

      const wasOpen = !wasWide && menu.matches(":popover-open");
      if (wasOpen) {
        menu.hidePopover?.();
      }

      header.classList.add("is-measuring", "is-wide");
      menu.removeAttribute("popover");

      const fits = inner.scrollWidth <= inner.clientWidth;
      if (fits) {
        lastCollapsedWidth = 0;
      } else {
        header.classList.remove("is-wide");
        menu.setAttribute("popover", "auto");
        lastCollapsedWidth = currentWidth;
        if (wasOpen) {
          menu.showPopover?.();
        }
      }

      requestAnimationFrame(() => header.classList.remove("is-measuring"));
    };

    const observer = new ResizeObserver(updateNavLayout);
    observer.observe(header);
    observer.observe(menu);
    updateNavLayout();
  }

  // Show/hide password toggle buttons
  document.querySelectorAll(".toggle-password").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("aria-controls");
      const input = targetId ? document.getElementById(targetId) : null;
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.textContent = show ? "Ocultar" : "Mostrar";
      btn.setAttribute("aria-pressed", String(show));
    });
  });

  // Confirmacion accesible para formularios destructivos (sin onclick inline)
  document.addEventListener("submit", (e) => {
    const msg = e.target?.dataset?.confirm;
    if (msg && !window.confirm(msg)) {
      e.preventDefault();
    }
  });
})();
