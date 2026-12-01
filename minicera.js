const header = document.getElementById("header");
const menuToggle = header.querySelector(".menu-toggle");
const navigation = document.getElementById("primary-nav");
const desktopNav = window.matchMedia("(min-width: 71.25em)");

function setMenu(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuToggle.addEventListener("click", () => {
  setMenu(menuToggle.getAttribute("aria-expanded") === "false");
});
navigation.addEventListener("click", (event) => {
  const link = event.target.closest("a[href^='#']");
  if (!link || desktopNav.matches) return;

  const section = document.getElementById(link.hash.slice(1));
  setMenu(false);
  if (!section) return;
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || menuToggle.getAttribute("aria-expanded") !== "true") return;
  setMenu(false);
  menuToggle.focus();
});
desktopNav.addEventListener("change", () => setMenu(false));
header.classList.add("nav-ready");

function updateHeader() {
  header.classList.toggle("is-compact", window.scrollY > 50);
}
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

const quoteForm = document.getElementById("quote-form");
const quoteResult = document.getElementById("quote-result");
const quoteStatus = document.getElementById("quote-status");
const quoteFallback = document.getElementById("quote-fallback");
const quoteLabels = {
  name: "Name",
  phone: "Phone/WhatsApp",
  email: "Email",
  product: "Product Name",
  city: "Supplier City (China)",
  packing: "Packing List",
  value: "Approximate Cargo Value",
  message: "Message",
};

quoteForm.addEventListener("input", (event) => {
  event.target.setCustomValidity("");
  quoteResult.hidden = true;
  quoteStatus.textContent = "";
});

quoteForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(quoteForm);

  for (const [name, value] of formData) {
    const field = quoteForm.elements.namedItem(name);
    if (field.required && !value.trim()) field.setCustomValidity("Please enter this information.");
  }
  const phone = formData.get("phone").trim();
  const digitCount = phone.replace(/\D/g, "").length;
  if (!/^\+?[\d ().-]+$/.test(phone) || digitCount < 7 || digitCount > 15) {
    quoteForm.elements.phone.setCustomValidity("Enter a phone number with 7 to 15 digits, including the country code if needed.");
  }
  if (!quoteForm.reportValidity()) return;

  const lines = ["Shipping quotation request", ""];
  for (const [name, label] of Object.entries(quoteLabels)) {
    const value = formData.get(name).trim();
    if (value) lines.push(label + ": " + value);
  }

  // TODO: Replace these draft links with the quote API or email service when one is available.
  const encodedMessage = encodeURIComponent(lines.join("\n"));
  const useEmail = event.submitter?.value === "email";
  const draftUrl = useEmail
    ? "mailto:info@miniceraenterprise.com?subject=Shipping%20quotation%20request&body=" + encodedMessage
    : "https://wa.me/918200767077?text=" + encodedMessage;

  quoteFallback.href = draftUrl;
  quoteFallback.target = useEmail ? "_self" : "_blank";
  quoteFallback.textContent = useEmail ? "Open email draft" : "Open WhatsApp draft";
  quoteResult.hidden = false;
  quoteStatus.textContent = useEmail
    ? "Your quotation draft is ready. Send it from your email app."
    : "Your quotation draft is ready. Send it from WhatsApp.";
  if (useEmail) window.location.href = draftUrl;
  else window.open(draftUrl, "_blank", "noopener,noreferrer");
});
quoteForm.hidden = false;
