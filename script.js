
const SUPABASE_URL = "https://fscsibokkbyrxgezovln.supabase.co/rest/v1/";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_nJPGQG18O6LVEDggENG_ug_PZlYFEnn";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
const form = document.getElementById("loginForm");
const statusText = document.getElementById("formStatus");
const password = document.getElementById("password");
const toggle = document.getElementById("togglePassword");
const toast = document.getElementById("toast");

document.getElementById("year").textContent = new Date().getFullYear();

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}

toggle.addEventListener("click", () => {
  const visible = password.type === "password";
  password.type = visible ? "text" : "password";
  toggle.textContent = visible ? "Hide" : "Show";
  toggle.setAttribute("aria-label", visible ? "Hide password" : "Show password");
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = document.getElementById("username").value.trim();
  const pass = password.value;
  if (!username || !pass) {
    statusText.textContent = "Enter sample details in both fields to preview the demo.";
    return;
  }
  // Intentionally no network request, credential storage, or real authentication.
  statusText.textContent = "Demo sign-in complete. No credentials were sent or saved.";
  showToast("Welcome to the Birrwin demo!");
  form.reset();
  password.type = "password";
  toggle.textContent = "Show";
});

document.getElementById("forgotLink").addEventListener("click", (event) => {
  event.preventDefault();
  showToast("Password recovery will be added when a secure account backend is configured.");
});
document.getElementById("registerLink").addEventListener("click", (event) => {
  event.preventDefault();
  showToast("Registration is not enabled in this front-end demo.");
});
document.getElementById("googleDemo").addEventListener("click", () => {
  showToast("Social sign-in is a visual demo and is not connected.");
});
