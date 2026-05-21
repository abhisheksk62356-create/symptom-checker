function getUsers() {
  return JSON.parse(localStorage.getItem("symptomUsers") || "{}");
}

function saveUsers(users) {
  localStorage.setItem("symptomUsers", JSON.stringify(users));
}

function openLogin() {
  const panel = document.getElementById("loginPanel");
  const message = document.getElementById("loginMessage");
  panel.classList.add("active");
  panel.setAttribute("aria-hidden", "false");
  message.style.color = "#bd2432";
  message.textContent = "";
}

function closeLogin() {
  const panel = document.getElementById("loginPanel");
  panel.classList.remove("active");
  panel.setAttribute("aria-hidden", "true");
}

function loginUser() {
  const username = document.getElementById("loginUsername").value.trim();
  const password = document.getElementById("loginPassword").value;
  const message = document.getElementById("loginMessage");
  const users = getUsers();

  message.style.color = "#bd2432";

  if (!username || !password) {
    message.textContent = "Please enter username and password.";
    return;
  }

  if (!users[username] || users[username].password !== password) {
    message.textContent = "Wrong username or password.";
    return;
  }

  localStorage.setItem("loggedInUser", username);
  message.style.color = "#177a57";
  message.textContent = "Logged in on this browser.";
  setTimeout(closeLogin, 600);
}

function registerUser() {
  const username = document.getElementById("loginUsername").value.trim();
  const password = document.getElementById("loginPassword").value;
  const message = document.getElementById("loginMessage");
  const users = getUsers();

  message.style.color = "#bd2432";

  if (!username || !password) {
    message.textContent = "Please enter username and password.";
    return;
  }

  if (password.length < 4) {
    message.textContent = "Password must be at least 4 characters.";
    return;
  }

  if (users[username]) {
    message.textContent = "Username already exists.";
    return;
  }

  users[username] = { password };
  saveUsers(users);
  localStorage.setItem("loggedInUser", username);
  message.style.color = "#177a57";
  message.textContent = "Account created on this browser.";
  setTimeout(closeLogin, 700);
}

document.getElementById("openLoginBtn")?.addEventListener("click", openLogin);
document.getElementById("closeLoginBtn")?.addEventListener("click", closeLogin);
document.getElementById("loginBtn")?.addEventListener("click", loginUser);
document.getElementById("signupBtn")?.addEventListener("click", registerUser);

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeLogin();
  }
});
