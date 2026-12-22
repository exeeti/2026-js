const API_URL = "http://localhost:5000";

const panels = {
  register: document.querySelector("#register-form"),
  login: document.querySelector("#login-form"),
  user: document.querySelector("#user-form"),
};
const registerError = document.querySelector("#register-error");
const loginError = document.querySelector("#login-error");
const greeting = document.querySelector("#greeting");

function showPanel(name) {
  for (const [panelName, panel] of Object.entries(panels)) {
    panel.hidden = panelName !== name;
  }
  registerError.hidden = true;
  loginError.hidden = true;
}

function showUser(user) {
  greeting.textContent = `Привет ${user}`;
  showPanel("user");
}

async function request(path, { method = "GET", body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authentication = `Bearer: ${token}`;

  const response = await fetch(API_URL + path, {
    method,
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

function credentials(form) {
  const data = new FormData(form);
  return { user: data.get("user"), password: data.get("password") };
}

document.querySelector("#to-login").addEventListener("click", (event) => {
  event.preventDefault();
  showPanel("login");
});

document.querySelector("#to-register").addEventListener("click", (event) => {
  event.preventDefault();
  showPanel("register");
});

document.querySelector("#register").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  if (button.disabled) return;

  button.disabled = true;
  registerError.hidden = true;
  try {
    await request("/user/register", { method: "POST", body: credentials(form) });
    form.reset();
    showPanel("login");
  } catch {
    registerError.textContent = "Регистрация не удалась";
    registerError.hidden = false;
  } finally {
    button.disabled = false;
  }
});

document.querySelector("#login").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  if (button.disabled) return;

  button.disabled = true;
  loginError.hidden = true;
  try {
    const response = await request("/user/login", {
      method: "POST",
      body: credentials(form),
    });
    const { user, token } = await response.json();
    localStorage.setItem("token", token);
    form.reset();
    showUser(user);
  } catch {
    loginError.textContent = "Вход не удался";
    loginError.hidden = false;
  } finally {
    button.disabled = false;
  }
});

const logout = document.querySelector("#logout");
logout.addEventListener("click", async () => {
  if (logout.disabled) return;
  logout.disabled = true;

  try {
    await request("/user/logout", {
      method: "POST",
      body: {},
      token: localStorage.getItem("token"),
    });
  } catch {
  } finally {
    localStorage.removeItem("token");
    showPanel("register");
    logout.disabled = false;
  }
});

async function start() {
  const token = localStorage.getItem("token");
  if (token) {
    try {
      const response = await request("/user/current", { token });
      const { user } = await response.json();
      showUser(user);
      return;
    } catch {
    }
  }

  showPanel("register");
}

start();
