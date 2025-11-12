const LoginController = {
  STORAGE_KEYS: {
    USERS: "pos_users",
    CURRENT_USER: "pos_current_user",
  },

  users: [],

  init() {
    this.loadUsers();
    this.checkAuth();
    this.bindEvents();
  },

  loadUsers() {
    const saved = localStorage.getItem(this.STORAGE_KEYS.USERS);
    this.users = saved
      ? JSON.parse(saved)
      : [
          { username: "admin", password: "admin123" },
          { username: "Daham", password: "dds123" },
        ];
    localStorage.setItem(this.STORAGE_KEYS.USERS, JSON.stringify(this.users));
  },

  checkAuth() {
    const user = localStorage.getItem(this.STORAGE_KEYS.CURRENT_USER);
    if (user) {
      this.showApp();
    }
  },

  bindEvents() {
    const form = document.getElementById("login-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        this.handleLogin();
      });
    }

    const logoutBtn = document.getElementById("btn-logout");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        this.logout();
      });
    }
  },

  handleLogin() {
    // Use unique names to avoid autofill
    const usernameInput = document.getElementById("pos-username-input");
    const passwordInput = document.getElementById("pos-password-input");
    const errorDiv = document.getElementById("login-error");

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    // Clear any previous error
    errorDiv.style.display = "none";

    const user = this.users.find(
      (u) => u.username === username && u.password === password
    );

    if (user) {
      localStorage.setItem(
        this.STORAGE_KEYS.CURRENT_USER,
        JSON.stringify(user)
      );
      this.showApp();
    } else {
      errorDiv.textContent = "Invalid username or password";
      errorDiv.style.display = "block";
      // Clear inputs on failure
      usernameInput.value = "";
      passwordInput.value = "";
    }
  },

  logout() {
    localStorage.removeItem(this.STORAGE_KEYS.CURRENT_USER);
    const loginPage = document.getElementById("login-page");
    const appContainer = document.getElementById("app-container");
    const form = document.getElementById("login-form");

    if (loginPage) loginPage.classList.add("active");
    if (appContainer) appContainer.style.display = "none";
    if (form) form.reset();

    // Clear input values explicitly
    const usernameInput = document.getElementById("pos-username-input");
    const passwordInput = document.getElementById("pos-password-input");
    if (usernameInput) usernameInput.value = "";
    if (passwordInput) passwordInput.value = "";
  },

  showApp() {
    const loginPage = document.getElementById("login-page");
    const appContainer = document.getElementById("app-container");

    if (loginPage) loginPage.classList.remove("active");
    if (appContainer) appContainer.style.display = "block";

    // Initialize main app
    if (typeof IndexController !== "undefined" && IndexController.init) {
      IndexController.init();
    }
  },
};

// Auto-init when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  LoginController.init();
});
