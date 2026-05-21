function addChatMessage(text, type) {
  const chatWindow = document.getElementById("chatWindow");
  const message = document.createElement("div");
  message.className = "chat-message " + type;
  message.textContent = text;
  chatWindow.appendChild(message);
  chatWindow.scrollTop = chatWindow.scrollHeight;
  return message;
}

async function sendChatMessage() {
  const input = document.getElementById("chatInput");
  const button = document.getElementById("sendChatBtn");
  const message = input.value.trim();

  if (!message) {
    alert("Please type a question first.");
    return;
  }

  addChatMessage(message, "user");
  input.value = "";
  button.disabled = true;
  const thinking = addChatMessage("Thinking...", "ai");

  try {
    const response = await fetch("/ai-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI assistance failed");
    }

    thinking.textContent = data.reply;
  } catch (error) {
    thinking.textContent = error.message || "Something went wrong. Please try again.";
  }

  button.disabled = false;
  input.focus();
}

document.getElementById("sendChatBtn")?.addEventListener("click", sendChatMessage);

document.getElementById("chatInput")?.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendChatMessage();
  }
});
