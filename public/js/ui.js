/* Progressive enhancement: responsive popover navbar + deferred form ARIA validation */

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

  // Sync aria-invalid & error aria-describedby only after user interaction
  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
    else el.removeAttribute("aria-describedby");
  };

  const supportsUserInvalid = CSS.supports("selector(:user-invalid)");
  const dirtyState = new WeakMap();

  const syncControl = (el) => {
    if (!el.matches?.("input, select, textarea")) return;
    let invalid = false;

    if (supportsUserInvalid) {
      invalid = el.matches(":user-invalid");
    } else {
      const state = dirtyState.get(el);
      if (state?.hasInteracted && state?.hasBlurred) {
        invalid = !el.validity.valid;
        el.classList.toggle("user-invalid-fallback", invalid);
        el.classList.toggle("user-valid-fallback", !invalid);
      }
    }

    el.setAttribute("aria-invalid", invalid ? "true" : "false");
    linkError(el, invalid);
  };

  document.querySelectorAll("input, select, textarea").forEach((el) => {
    el.setAttribute("aria-invalid", "false");
  });

  document.addEventListener(
    "blur",
    (e) => {
      const el = e.target;
      if (!el.matches?.("input, select, textarea")) return;
      const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      st.hasBlurred = true;
      dirtyState.set(el, st);
      syncControl(el);
    },
    true
  );

  document.addEventListener("input", (e) => {
    const el = e.target;
    if (!el.matches?.("input, select, textarea")) return;
    const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
    st.hasInteracted = true;
    dirtyState.set(el, st);
    syncControl(el);
  });

  document.addEventListener(
    "invalid",
    (e) => {
      const el = e.target;
      dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
      syncControl(el);
    },
    true
  );

  // Confirmacion accesible para formularios destructivos (sin onclick inline)
  document.addEventListener("submit", (e) => {
    const msg = e.target?.dataset?.confirm;
    if (msg && !window.confirm(msg)) {
      e.preventDefault();
    }
  });
})();
