
const supabaseClient = window.supabase.createClient(
  "https://fscsibokkbyrxgezovln.supabase.co",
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

function showDashboard(user) {
  document.querySelector(".form-wrap").style.display = "none";
  document.getElementById("dashboardSection").style.display = "block";

  document.getElementById("dashboardEmail").textContent =
    user.email || "Not available";
document.getElementById("profileName").textContent =
  user.user_metadata?.full_name || "Not provided";
document.getElementById("editFullName").value =
  user.user_metadata?.full_name || "";

document.getElementById("editPhone").value =
  user.user_metadata?.phone_number || "";

document.getElementById("profileEmail").textContent =
  user.email || "Not available";

document.getElementById("profilePhone").textContent =
  user.phone_confirmed_at ? "Verified" : "Not verified";

document.getElementById("profileStatus").textContent =
  user.email_confirmed_at ? "Email confirmed" : "Email not confirmed";
  document.getElementById("dashboardPhone").textContent =
    user.phone_confirmed_at
      ? user.phone || "Verified"
      : "Not verified";

  document.getElementById("dashboardStatus").textContent =
    user.email_confirmed_at ? "Email confirmed" : "Email not confirmed";

  showToast("Welcome to your Birrwin dashboard!");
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

  showDashboard(data.user);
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
document.getElementById("logoutButton").addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    showToast(error.message);
    return;
  }

  document.getElementById("dashboardSection").style.display = "none";
  document.querySelector(".form-wrap").style.display = "block";

  showLogin();
  showToast("You have logged out successfully.");
});
document.getElementById("saveProfileButton").addEventListener("click", async () => {
  const fullName = document.getElementById("editFullName").value.trim();
  const phone = document.getElementById("editPhone").value.trim();
  const status = document.getElementById("profileUpdateStatus");

  status.textContent = "Saving profile...";

  const normalizedPhone = phone.replace(/[\s()-]/g, "");

  if (!/^\+?[1-9]\d{7,14}$/.test(normalizedPhone)) {
    status.textContent = "Enter a valid phone number with country code.";
    return;
  }

  const { data, error } = await supabaseClient.auth.updateUser({
    data: {
      full_name: fullName,
      phone_number: normalizedPhone
    }
  });

  if (error) {
    status.textContent = error.message;
    return;
  }

  status.textContent = "Profile updated successfully!";

  document.getElementById("profileName").textContent =
    data.user.user_metadata.full_name || "Not provided";

  document.getElementById("profilePhone").textContent = "Not verified";
  document.getElementById("dashboardPhone").textContent = "Not verified";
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

supabaseClient.auth.getSession().then(({ data, error }) => {
  if (error) {
    console.error("Session check failed:", error.message);
    return;
  }

  if (data.session) {
    showDashboard(data.session.user);
  }
});
document.querySelectorAll(".sports-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const selectedTab = tab.dataset.tab;

    document.querySelectorAll(".sports-tab").forEach((button) => {
      button.classList.remove("active");
    });

    tab.classList.add("active");

    document.getElementById("liveMatches").style.display =
      selectedTab === "live" ? "block" : "none";

    document.getElementById("upcomingMatches").style.display =
      selectedTab === "upcoming" ? "block" : "none";

    document.getElementById("resultsMatches").style.display =
      selectedTab === "results" ? "block" : "none";
  });
});
document.querySelectorAll(".sport-button").forEach((button) => {
  button.addEventListener("click", () => {
    const sport = button.dataset.sport;
alert("Selected sport: " + sport);
    document.querySelectorAll(".sport-button").forEach((item) => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    const sportName =
      sport.charAt(0).toUpperCase() + sport.slice(1);

    document.querySelector("#liveMatches h3").textContent =
      "🔴 Live " + sportName + " Matches";

    document.querySelector("#upcomingMatches h3").textContent =
      "📅 Upcoming " + sportName + " Matches";

    document.querySelector("#resultsMatches h3").textContent =
      "🏆 " + sportName + " Results";
  });
});
