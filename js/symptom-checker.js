let selectedTags = [];

function toggleTag(element, symptomName) {
  if (element.classList.contains("active")) {
    element.classList.remove("active");
    selectedTags = selectedTags.filter(symptom => symptom !== symptomName);
  } else {
    element.classList.add("active");
    selectedTags.push(symptomName);
  }
}

function getAllSymptoms() {
  const typed = document.getElementById("symptomBox").value.trim();
  const description = document.getElementById("patientDescription").value.trim();
  const tagged = selectedTags.join(", ");
  const parts = [];

  if (typed) parts.push("Symptoms: " + typed);
  if (tagged) parts.push("Selected symptoms: " + tagged);
  if (description) parts.push("Patient description: " + description);

  return parts.join(". ");
}

async function checkSymptoms() {
  const symptoms = getAllSymptoms();
  const button = document.getElementById("checkBtn");
  const results = document.getElementById("results");
  const loading = document.getElementById("loadingMsg");
  const resultList = document.getElementById("resultList");

  if (!symptoms) {
    alert("Please describe symptoms or tap a common symptom first.");
    return;
  }

  button.disabled = true;
  results.style.display = "block";
  loading.style.display = "block";
  resultList.innerHTML = "";

  try {
    const response = await fetch("/check-symptoms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ symptoms })
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Symptom check failed");
    }

    let html = "<h3>Possible conditions:</h3>";
    data.illnesses.forEach(illness => {
      const badgeClass = illness.match === "High" ? "high" : illness.match === "Medium" ? "medium" : "low";
      html += `
        <div class="result-card">
          <span class="badge ${badgeClass}">${illness.match} match</span>
          <h3>${illness.name}</h3>
          <p>${illness.why}</p>
          <p><strong>Advice:</strong> ${illness.advice}</p>
        </div>
      `;
    });

    html += '<div class="disclaimer"><strong>Important:</strong> This is general information only. It is not a medical diagnosis. Please visit a qualified doctor for proper evaluation and treatment.</div>';
    resultList.innerHTML = html;
  } catch (error) {
    resultList.innerHTML = '<p style="color:#bd2432;">' + (error.message || "Something went wrong. Please try again.") + "</p>";
  }

  loading.style.display = "none";
  button.disabled = false;
}

document.querySelectorAll("[data-symptom]").forEach(tag => {
  tag.addEventListener("click", () => toggleTag(tag, tag.dataset.symptom));
});

document.getElementById("checkBtn")?.addEventListener("click", checkSymptoms);
