document.querySelectorAll('a[href="index.html"]').forEach(link => {
  if (link.textContent.trim().toLowerCase() === "logout") {
    link.addEventListener("click", () => {
      localStorage.removeItem("loggedInUser");
    });
  }
});
