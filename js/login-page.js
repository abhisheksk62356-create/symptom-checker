const usernameInput = document.getElementById("loginUsername");
const passwordInput = document.getElementById("loginPassword");
const message = document.getElementById("loginMessage");

function getUsers() {
  return JSON.parse(localStorage.getItem("symptomUsers") || "{}");
}

function saveUsers(users) {
  localStorage.setItem("symptomUsers", JSON.stringify(users));
}

function showMessage(text, color = "#ffb4ab") {
  message.style.color = color;
  message.textContent = text;
}

function loginUser() {
  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  const users = getUsers();

  if (!username || !password) {
    showMessage("Please enter your user name and password.");
    return;
  }

  if (!users[username]) {
    showMessage("No account found. Please sign up first.");
    return;
  }

  if (users[username].password !== password) {
    showMessage("Wrong password. Please check your sign-up details.");
    return;
  }

  localStorage.setItem("loggedInUser", username);
  window.location.href = "home.html";
}

function signUpUser() {
  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  const users = getUsers();

  if (!username || !password) {
    showMessage("Enter a user name and password, then sign up.");
    return;
  }

  if (password.length < 4) {
    showMessage("Password must be at least 4 characters.");
    return;
  }

  if (users[username]) {
    showMessage("This user name already exists. You can login now.", "#5de6ff");
    return;
  }

  users[username] = { password };
  saveUsers(users);
  showMessage("Sign up complete. Now click Login.", "#5de6ff");
}

document.getElementById("loginSubmitBtn").addEventListener("click", loginUser);
document.getElementById("requestAccessBtn").addEventListener("click", signUpUser);

document.querySelectorAll('a[href="about.html"], a[href^="services.html"]').forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    showMessage("Please sign up and login before opening this page.", "#5de6ff");
  });
});

document.getElementById("forgotBtn").addEventListener("click", () => {
  showMessage("If you forgot the password, create a new user name with Sign up first.", "#5de6ff");
});

document.getElementById("togglePasswordBtn").addEventListener("click", event => {
  const isPassword = passwordInput.type === "password";
  passwordInput.type = isPassword ? "text" : "password";
  event.target.textContent = isPassword ? "hide" : "show";
});

document.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    loginUser();
  }
});
