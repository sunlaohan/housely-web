const newsletter = 'form[data-framer-name="Form Newsletter"]';
const storageKey = "margin-journal-newsletter-preview";

document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.matches(newsletter)) return;

  event.preventDefault();
  event.stopImmediatePropagation();

  const emailInput = form.querySelector('input[type="email"]');
  if (!emailInput?.value.trim() || !form.reportValidity()) return;

  let status = form.nextElementSibling;
  if (!status?.matches(".local-newsletter-status")) {
    status = document.createElement("p");
    status.className = "local-newsletter-status";
    status.setAttribute("role", "status");
    status.style.cssText = "color:inherit;font:500 12px/1.5 Inter, sans-serif;margin:0";
    form.after(status);
  }

  try {
    localStorage.setItem(storageKey, emailInput.value.trim());
    form.reset();
    status.textContent = "Preview saved on this device.";
  } catch {
    status.textContent = "This browser couldn’t save the address.";
  }
}, { capture: true });
