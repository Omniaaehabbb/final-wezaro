// Redirect if already logged in
if (localStorage.getItem("loggedIn") === "true") {
  window.location.href = "Store_Dashboard.html";
}

document.addEventListener("DOMContentLoaded", () => {

  // Elements
  const btnLogin = document.getElementById("btn-login");
  const btnSignup = document.getElementById("btn-signup");
  const loginForm = document.getElementById("login-form");
  const signupForm = document.getElementById("signup-form");
  const authImage = document.getElementById("auth-image");
  const formTitle = document.getElementById("form-title");
  const formSub = document.getElementById("form-sub");
  const alertBox = document.getElementById("alert-box");
  const authContainer = document.getElementById("auth-container");

  // ---------- FUNCTIONS ----------
  function showAlert(msg, type = "danger") {
    alertBox.innerText = msg;
    alertBox.className = `alert alert-${type} text-center`;
    alertBox.classList.remove("d-none");
    setTimeout(() => alertBox.classList.add("d-none"), 2500);
  }

  function showLogin() {
    signupForm.classList.add("d-none");
    loginForm.classList.remove("d-none");

    btnLogin.classList.add("active");
    btnSignup.classList.remove("active");

    authImage.src = "assets/images/image-login.png";
    formTitle.textContent = "Welcome Back 👋";
    formSub.textContent = "Please login to access your dashboard";

    history.replaceState(null, "", "#login");
  }

  function showSignup() {
    loginForm.classList.add("d-none");
    signupForm.classList.remove("d-none");

    btnSignup.classList.add("active");
    btnLogin.classList.remove("active");

    authImage.src = "assets/images/image-login-2.png";
    formTitle.textContent = "Create Your Account";
    formSub.textContent = "Join us to manage your store easily";

    history.replaceState(null, "", "#signup");
  }

  // ---------- FIX: DIRECT MODE BEFORE RENDER (NO FLASH) ----------
  if (window.location.hash === "#signup") {
    signupForm.classList.remove("d-none");
    loginForm.classList.add("d-none");
    btnSignup.classList.add("active");
    btnLogin.classList.remove("active");
  } else {
    loginForm.classList.remove("d-none");
    signupForm.classList.add("d-none");
    btnLogin.classList.add("active");
    btnSignup.classList.remove("active");
  }

  // Then trigger full animation logic
  setTimeout(() => {
    if (window.location.hash === "#signup") {
      showSignup();
    } else {
      showLogin();
    }
  }, 0);

  // ---------- BUTTON LISTENERS ----------
  btnLogin.addEventListener("click", showLogin);
  btnSignup.addEventListener("click", showSignup);

  // ---------- SHOW/HIDE PASSWORD ----------
  document.querySelectorAll(".toggle-password").forEach(icon => {
    icon.addEventListener("click", () => {
      const input = icon.previousElementSibling;
      input.type = input.type === "password" ? "text" : "password";
      icon.classList.toggle("bi-eye");
      icon.classList.toggle("bi-eye-slash");
    });
  });

  // ---------- PASSWORD HASH ----------
  async function hashPassword(password) {
    const enc = new TextEncoder();
    const salt = "warezo_secret_salt";
    const buffer = await crypto.subtle.digest("SHA-256", enc.encode(password + salt));
    return [...new Uint8Array(buffer)].map(b => b.toString(16).padStart(2, "0")).join("");
  }

  // ---------- SIGNUP ----------
  signupForm.addEventListener("submit", async e => {
    e.preventDefault();

    const name = document.getElementById("signup-name").value.trim();
    const email = document.getElementById("signup-email").value.trim();
    const pass = document.getElementById("signup-password").value;
    const confirm = document.getElementById("signup-confirm").value;

    if (!name) return showAlert("Enter your name");
    if (!email.includes("@")) return showAlert("Invalid email");
    if (pass.length < 8) return showAlert("Password too weak");
    if (pass !== confirm) return showAlert("Passwords do not match");

    const passHash = await hashPassword(pass);

    localStorage.setItem("user", JSON.stringify({ name, email, passHash }));
    localStorage.setItem("loggedIn", "true");

    showAlert("Account created successfully!", "success");

    setTimeout(() => window.location.href = "Store_Dashboard.html", 1200);
  });

  // ---------- LOGIN ----------
  loginForm.addEventListener("submit", async e => {
    e.preventDefault();

    const email = document.getElementById("login-email").value;
    const pass = document.getElementById("login-password").value;

    const saved = localStorage.getItem("user");
    if (!saved) return showAlert("No account found");

    const user = JSON.parse(saved);
    const hash = await hashPassword(pass);

    if (user.email !== email || user.passHash !== hash) {
      authContainer.classList.add("shake-page");
      showAlert("Incorrect email or password");
      setTimeout(() => authContainer.classList.remove("shake-page"), 400);
      return;
    }

    localStorage.setItem("loggedIn", "true");
    showAlert("Login successful!", "success");

    setTimeout(() => window.location.href = "Store_Dashboard.html", 1000);
  });

});

// ---------- DIRECT SIGNUP FROM HOMEPAGE ----------
document.addEventListener("click", (e) => {
  if (e.target.id === "go-signup") {
    e.preventDefault();
    window.location.href = "login.html#signup";
  }
});
