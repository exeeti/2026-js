const api = "http://localhost:5000/user/";
const register = document.querySelector("#register");
const login = document.querySelector("#login");
const logout = document.querySelector("#logout");
const registerError = document.querySelector("#register-error");
const loginError = document.querySelector("#login-error");

function showPage(name) {
  document.querySelector("#register-form").hidden = name !== "register";
  document.querySelector("#login-form").hidden = name !== "login";
  document.querySelector("#user-form").hidden = name !== "user";
  registerError.hidden = true;
  loginError.hidden = true;
}

function showUser(name) {
  document.querySelector("#greeting").textContent = "Привет " + name;
  showPage("user");
}

document.querySelector("#to-login").onclick = function (event) {
  event.preventDefault();
  showPage("login");
};

document.querySelector("#to-register").onclick = function (event) {
  event.preventDefault();
  showPage("register");
};

async function sendForm(path, form) {
  const data = {
    user: form.elements.user.value,
    password: form.elements.password.value
  };

  const response = await fetch(api + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  if (!response.ok) throw new Error("Ошибка " + response.status);
  return response.json();
}

register.onsubmit = async function (event) {
  event.preventDefault();
  const button = register.querySelector("button");
  if (button.disabled) return;
  button.disabled = true;
  registerError.hidden = true;

  try {
    await sendForm("register", register);
    register.reset();
    showPage("login");
  } catch {
    registerError.textContent = "Регистрация не удалась";
    registerError.hidden = false;
  } finally {
    button.disabled = false;
  }
};

login.onsubmit = async function (event) {
  event.preventDefault();
  const button = login.querySelector("button");
  if (button.disabled) return;
  button.disabled = true;
  loginError.hidden = true;

  try {
    const data = await sendForm("login", login);
    localStorage.setItem("token", data.token);
    login.reset();
    showUser(data.user);
  } catch {
    loginError.textContent = "Вход не удался";
    loginError.hidden = false;
  } finally {
    button.disabled = false;
  }
};

function authHeaders(token) {
  return { Authentication: "Bearer: " + token };
}

logout.onclick = async function () {
  logout.disabled = true;
  const token = localStorage.getItem("token");
  try {
    await fetch(api + "logout", {
      method: "POST",
      headers: authHeaders(token)
    });
  } catch {
    console.warn("Не удалось связаться с сервером");
  } finally {
    localStorage.removeItem("token");
    showPage("register");
    logout.disabled = false;
  }
};

async function start() {
  const token = localStorage.getItem("token");
  if (token) {
    try {
      const response = await fetch(api + "current", {
        headers: authHeaders(token)
      });
      if (response.ok) {
        const data = await response.json();
        showUser(data.user);
        return;
      }
    } catch {
      console.warn("Не удалось проверить вход");
    }
  }
  showPage("register");
}

start();
