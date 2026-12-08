/* Validaciones Front-end CamiStar ★ (Sprint 7)
 * Reglas alineadas 1:1 con express-validator en back-end,
 * diferidas tras interacción (blur / submit) + recuperación inmediata en input.
 */

(() => {
  const ALLOWED_IMAGE_EXTS = [".jpg", ".jpeg", ".png", ".webp"];
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PASSWORD_REGEX = /(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}/;

  const announcer = document.createElement("div");
  announcer.setAttribute("aria-live", "polite");
  announcer.classList.add("visually-hidden");
  document.body.append(announcer);

  const dirtyState = new WeakMap();
  let announceTimer;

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

  const setErrorUI = (el, message, announce = false) => {
    const errorBox = el.dataset.error ? document.getElementById(el.dataset.error) : null;
    const isInvalid = Boolean(message);

    el.setCustomValidity(message || "");
    el.setAttribute("aria-invalid", isInvalid ? "true" : "false");
    el.classList.toggle("user-invalid-fallback", isInvalid);
    el.classList.toggle("user-valid-fallback", !isInvalid);
    linkError(el, isInvalid);

    if (errorBox) {
      errorBox.style.display = isInvalid ? "block" : "none";
      if (isInvalid) {
        errorBox.innerHTML = `<span role="img" aria-label="Error">❌</span> ${message}`;
      }
    }

    if (announce && isInvalid) {
      clearTimeout(announceTimer);
      announcer.textContent = message;
    }
  };

  const getCustomMessage = (control) => {
    const formType = control.form?.dataset?.validate || "";
    const name = control.name;
    const value = control.type === "checkbox" ? control.checked : (control.value || "").trim();

    if (control.type === "file") {
      const file = control.files?.[0];
      if (!file) return "";
      const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
      if (!ALLOWED_IMAGE_EXTS.includes(ext)) {
        return "Formato de imagen inválido. Usá JPG, JPEG, PNG o WEBP.";
      }
      return "";
    }

    if (control.type === "checkbox" && control.required && !value) {
      return "Debés marcar esta casilla para continuar.";
    }

    if (control.required && !String(value).trim()) {
      return "Este campo es obligatorio.";
    }

    if (control.type === "email" && value && !EMAIL_REGEX.test(value)) {
      return "Ingresá un email válido (ej: camila@ejemplo.com).";
    }

    if (formType === "register") {
      if ((name === "firstName" || name === "lastName") && String(value).length < 2) {
        return "Debe tener al menos 2 caracteres.";
      }
      if (name === "password" && !PASSWORD_REGEX.test(control.value || "")) {
        return "Mínimo 8 caracteres, una mayúscula, una minúscula y un número.";
      }
    }

    if (formType === "product") {
      if (name === "name" && String(value).length < 5) {
        return "El nombre de la película debe tener al menos 5 caracteres.";
      }
      if (name === "description" && String(value).length < 20) {
        return "La descripción debe tener al menos 20 caracteres.";
      }
      if (name === "price" && (Number.isNaN(Number(value)) || Number(value) < 100)) {
        return "El precio debe ser numérico y mayor o igual a $100.";
      }
    }

    return "";
  };

  const validateControl = (control, announce = false) => {
    if (!control.matches?.("input, select, textarea")) return true;
    if (control.type === "search" || control.type === "hidden" || control.type === "submit") return true;

    const msg = getCustomMessage(control);
    setErrorUI(control, msg, announce);
    return !msg;
  };

  document.querySelectorAll("form[data-validate]").forEach((form) => {
    // Mantiene constraints HTML5 como fallback sin JS y activa validación enriquecida con JS
    form.setAttribute("novalidate", "");

    form.querySelectorAll("input, select, textarea").forEach((el) => {
      if (!el.hasAttribute("aria-invalid")) {
        el.setAttribute("aria-invalid", "false");
      }
    });

    form.addEventListener(
      "blur",
      (e) => {
        const el = e.target;
        if (!el.matches?.("input, select, textarea")) return;
        const st = dirtyState.get(el) || { hasInteracted: false };
        if (st.hasInteracted || el.value) {
          validateControl(el, true);
        }
      },
      true
    );

    form.addEventListener("input", (e) => {
      const el = e.target;
      if (!el.matches?.("input, select, textarea")) return;
      dirtyState.set(el, { hasInteracted: true });
      if (el.getAttribute("aria-invalid") === "true" || el.type === "file") {
        validateControl(el, false);
      }
    });

    form.addEventListener("change", (e) => {
      const el = e.target;
      if (!el.matches?.("input[type='file'], input[type='checkbox'], select")) return;
      dirtyState.set(el, { hasInteracted: true });
      validateControl(el, true);
    });

    form.addEventListener("submit", (e) => {
      let firstInvalid = null;
      const controls = [...form.querySelectorAll("input, select, textarea")];

      for (const control of controls) {
        const valid = validateControl(control, false);
        if (!valid && !firstInvalid) {
          firstInvalid = control;
        }
      }

      if (firstInvalid) {
        e.preventDefault();
        firstInvalid.focus();
        const errorBox = firstInvalid.dataset.error
          ? document.getElementById(firstInvalid.dataset.error)
          : null;
        if (errorBox) {
          announcer.textContent = errorBox.textContent.trim();
        }
      }
    });
  });
})();
