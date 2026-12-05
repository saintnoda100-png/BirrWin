document.addEventListener("DOMContentLoaded", () => {
  const authSection = document.getElementById("authSection");
  const loginSection = document.getElementById("loginSection");
  const registerSection = document.getElementById("registerSection");

  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");

  const loginStatus = document.getElementById("formStatus");
  const registerStatus = document.getElementById("registerStatus");

  const username = document.getElementById("username");
  const password = document.getElementById("password");

  function showLogin() {
    loginSection.classList.remove("hidden");
    registerSection.classList.add("hidden");
    loginStatus.textContent = "";
  }

  function showRegistration() {
    loginSection.classList.add("hidden");
    registerSection.classList.remove("hidden");
    registerStatus.textContent = "";
  }

  document.getElementById("registerLink").addEventListener("click", (event) => {
    event.preventDefault();
    showRegistration();
  });

  document.getElementById("backToLogin").addEventListener("click", (event) => {
    event.preventDefault();
    showLogin();
  });

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    loginStatus.textContent = "Signing in...";

    const email = username.value.trim();
    const pass = password.value;

    const { error } = await supabaseClient.auth.signInWithPassword({
      email,
      password: pass
    });

    if (error) {
      loginStatus.textContent = error.message;
      return;
    }

    authSection.classList.add("hidden");
  });

  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    registerStatus.textContent = "Creating your account...";

    const email = document.getElementById("regEmail").value.trim();
    const phone = document.getElementById("regPhone").value.trim();
    const pass = document.getElementById("regPassword").value;

    const normalizedPhone = phone.replace(/[\s()-]/g, "");

    if (!/^\+?[1-9]\d{7,14}$/.test(normalizedPhone)) {
      registerStatus.textContent =
        "Enter a valid phone number with country code, such as +2519XXXXXXXX.";
      return;
    }

    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password: pass,
      options: {
        data: { phone_number: normalizedPhone },
        emailRedirectTo: window.location.origin
      }
    });

    if (error) {
      registerStatus.textContent = error.message;
      return;
    }

    if (data.session) {
      authSection.classList.add("hidden");
      registerStatus.textContent = "Account created successfully!";
    } else {
      registerStatus.textContent =
        "Account created. Please check your email for a confirmation link.";
    }

    registerForm.reset();
  });

  document.getElementById("forgotLink").addEventListener("click", async (event) => {
    event.preventDefault();

    const email = username.value.trim();

    if (!email) {
      loginStatus.textContent = "Enter your email address first.";
      return;
    }

    loginStatus.textContent = "Sending recovery email...";

    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin
    });

    loginStatus.textContent = error
      ? error.message
      : "Check your email for the password recovery link.";
  });

  supabaseClient.auth.getSession().then(({ data, error }) => {
    if (error) {
      console.error("Session check failed:", error.message);
      return;
    }

    if (data.session) {
      authSection.classList.add("hidden");
    }
  });

  supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT") {
      authSection.classList.remove("hidden");
      showLogin();
    }

    if (session && event === "SIGNED_IN") {
      authSection.classList.add("hidden");
    }
  });
});
