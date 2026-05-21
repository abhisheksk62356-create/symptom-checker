function closeServices() {
  document.querySelectorAll(".tool-panel").forEach(panel => panel.classList.remove("active"));
}

function openService(serviceName) {
  const panelMap = {
    doctor: "doctorPanel",
    ai: "aiPanel",
    symptom: "symptomPanel",
    family: "familyPanel",
    insights: "insightsPanel"
  };

  closeServices();

  const panel = document.getElementById(panelMap[serviceName]);
  if (panel) {
    panel.classList.add("active");
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

document.querySelectorAll("[data-service]").forEach(button => {
  button.addEventListener("click", () => openService(button.dataset.service));
});

document.querySelectorAll(".close-tool").forEach(button => {
  button.addEventListener("click", closeServices);
});

document.querySelectorAll("[data-family-member]").forEach(button => {
  button.addEventListener("click", () => {
    openService("symptom");
    document.getElementById("patientDescription").value = "Family profile: " + button.dataset.familyMember;
  });
});

function openServiceFromHash() {
  const serviceName = window.location.hash.replace("#", "");
  if (serviceName) {
    openService(serviceName);
  }
}

window.addEventListener("hashchange", openServiceFromHash);
openServiceFromHash();
