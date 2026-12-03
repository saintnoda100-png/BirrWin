
const supabaseClient = window.supabase.createClient(
  "https://fscsibokkbyrxgezovln.supabase.co/rest/v1/",
  "sb_publishable_nJPGQG18O6LVEDggENG_ug_PZlYFEnn"
);

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const registerSection = document.getElementById("registerSection");
const loginStatus = document.getElementById("formStatus");
const registerStatus = document.getElementById("registerStatus");
const password = document.getElementById("password");
const toggle = document.getElementById("togglePassword");

document.getElementById("year").textContent = new Date().getFullYear();

document.querySelector(".demo-note").style.display = "none";
document.querySelector(".secure").textContent = "Secure sign-in";

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function showRegistration() {
  loginForm.style.display = "none";
  document.getElementById("registerSection").style.display = "block";
  document.querySelector(".form-heading h2").textContent = "Create your account";
  document.querySelector(".form-heading p").textContent = "Join Birrwin today.";
}

function showLogin() {
  loginForm.style.display = "block";
  registerSection.style.display = "none";
  document.querySelector(".form-heading h2").textContent = "Sign in to Birrwin";
  document.querySelector(".form-heading p").textContent = "Enter your details to continue.";
}

document.getElementById("registerLink").addEventListener("click", (event) => {
  event.preventDefault();
  showRegistration();
});

document.querySelector(".register").addEventListener("click", (event) => {
  event.preventDefault();
  showRegistration();
});

document.getElementById("backToLogin").addEventListener("click", (event) => {
  event.preventDefault();
  showLogin();
});

toggle.addEventListener("click", () => {
  const visible = password.type === "password";
  password.type = visible ? "text" : "password";
  toggle.textContent = visible ? "Hide" : "Show";
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  loginStatus.textContent = "Signing in...";

  const email = document.getElementById("username").value.trim();
  const pass = password.value;

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email,
    password: pass
  });

  if (error) {
    loginStatus.textContent = error.message;
    return;
  }

  loginStatus.textContent = "Welcome back!";
  showToast("You are signed in to Birrwin.");
  console.log("Signed-in user:", data.user.id);
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  registerStatus.textContent = "Creating your account...";

  const email = document.getElementById("regEmail").value.trim();
  const phone = document.getElementById("regPhone").value.trim();
  const pass = document.getElementById("regPassword").value;

  const normalizedPhone = phone.replace(/[\s()-]/g, "");

  if (!/^\+?[1-9]\d{7,14}$/.test(normalizedPhone)) {
    registerStatus.textContent = "Enter a valid phone number with country code, such as +2519XXXXXXXX.";
    return;
  }

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password: pass,
    options: {
      data: {
        phone_number: normalizedPhone
      },
      emailRedirectTo: window.location.origin
    }
  });

  if (error) {
    registerStatus.textContent = error.message;
    return;
  }

  if (data.session) {
    registerStatus.textContent = "Account created successfully!";
  } else {
    registerStatus.textContent = "Account created. Please check your email for a confirmation link.";
  }

  registerForm.reset();
});

document.getElementById("forgotLink").addEventListener("click", async (event) => {
  event.preventDefault();

  const email = document.getElementById("username").value.trim();

  if (!email) {
    loginStatus.textContent = "Enter your email address first.";
    return;
  }

  const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin
  });

  loginStatus.textContent = error
    ? error.message
    : "Check your email for the password recovery link.";
});

document.getElementById("googleDemo").style.display = "none";
