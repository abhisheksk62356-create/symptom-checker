const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

function localMatches(symptoms) {
  const text = symptoms.toLowerCase();
  const rules = [
    {
      name: "Common Cold",
      keywords: ["cough", "sore throat", "runny nose", "sneezing", "fatigue"],
      why: "Cold-like symptoms often include cough, sore throat, runny nose, and tiredness.",
      advice: "Rest, drink fluids, and consider seeing a doctor if symptoms worsen or last several days."
    },
    {
      name: "Flu",
      keywords: ["fever", "body aches", "headache", "fatigue", "chills"],
      why: "Fever, body aches, headache, and fatigue can occur with flu-like illness.",
      advice: "Rest, hydrate, and contact a clinician promptly if symptoms are severe or you are high-risk."
    },
    {
      name: "Migraine or Tension Headache",
      keywords: ["headache", "dizziness", "nausea", "light sensitivity"],
      why: "Headache with dizziness or nausea can happen with migraine or tension-type headaches.",
      advice: "Rest in a quiet place and seek urgent care for sudden, severe, or unusual headache."
    },
    {
      name: "Urgent Symptom: Chest Pain",
      keywords: ["chest pain", "shortness of breath", "pressure"],
      why: "Chest pain or breathing trouble can sometimes signal an urgent medical problem.",
      advice: "Seek urgent medical care now, especially with shortness of breath, sweating, or pain spreading to arm or jaw."
    }
  ];

  const matches = rules
    .map(rule => ({
      score: rule.keywords.filter(keyword => text.includes(keyword)).length,
      rule
    }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ score, rule }) => ({
      name: rule.name,
      match: score >= 3 ? "High" : score === 2 ? "Medium" : "Low",
      why: rule.why,
      advice: rule.advice
    }));

  return matches.length ? matches : [{
    name: "General Symptom Review",
    match: "Low",
    why: "The symptoms are not specific enough to match the common patterns in this checker.",
    advice: "Track your symptoms and speak with a qualified doctor for personal medical advice."
  }];
}

function localChatReply(message) {
  const text = message.toLowerCase();

  if (text.includes("chest pain") || text.includes("shortness of breath") || text.includes("can't breathe")) {
    return "Chest pain or trouble breathing can be urgent. Please seek emergency medical care now, especially if the pain is severe, spreading, or comes with sweating, dizziness, nausea, or breathlessness.";
  }

  if (text.includes("fever")) {
    return "Fever can happen with many infections. Rest, drink fluids, and track your temperature. Please contact a doctor if the fever is high, lasts more than a few days, or comes with severe symptoms.";
  }

  if (text.includes("headache")) {
    return "Headaches can come from stress, dehydration, migraine, infection, or other causes. Rest, hydrate, and seek urgent care for a sudden severe headache, weakness, confusion, stiff neck, or vision changes.";
  }

  return "I can help explain symptoms in general terms. Tell me the patient's age, main symptoms, how long they have been happening, and any severe signs. This is not a diagnosis, so a qualified doctor should confirm any medical concern.";
}

app.post("/ai-chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: "Message is required" });
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return res.json({
        warning: "Missing ANTHROPIC_API_KEY in .env, so a local fallback reply was used.",
        reply: localChatReply(message)
      });
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 700,
        system: "You are a helpful medical information assistant. Give general health information, not a diagnosis. Encourage urgent care for emergency symptoms and recommend seeing a qualified doctor for personal medical advice.",
        messages: [
          {
            role: "user",
            content: message
          }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "Anthropic API error"
      });
    }

    const reply = data.content
      .filter(block => block.type === "text")
      .map(block => block.text)
      .join("")
      .trim();

    res.json({ reply });

  } catch (error) {
    console.error(error);
    res.json({
      warning: "The AI service failed, so a local fallback reply was used.",
      reply: localChatReply(req.body.message || "")
    });
  }
});

app.post("/check-symptoms", async (req, res) => {
  try {
    const { symptoms } = req.body;

    if (!symptoms || !symptoms.trim()) {
      return res.status(400).json({ error: "Symptoms are required" });
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return res.json({
        warning: "Missing ANTHROPIC_API_KEY in .env, so local fallback results were used.",
        illnesses: localMatches(symptoms)
      });
    }

    const prompt = `
You are a helpful medical information assistant.
A patient says: "${symptoms}"

List 3 possible illnesses that match these symptoms.
Reply ONLY with a JSON array. No extra text, no markdown.

Format:
[
  {
    "name": "Common Cold",
    "match": "High",
    "why": "Fever, sore throat and runny nose are classic cold symptoms.",
    "advice": "Rest at home and drink plenty of fluids."
  }
]

"match" must be one of: High, Medium, Low.
This is general information only and not a diagnosis.
`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [
          {
            role: "user",
            content: prompt
          }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "Anthropic API error"
      });
    }

    const rawText = data.content
      .filter(block => block.type === "text")
      .map(block => block.text)
      .join("");

    const clean = rawText.replace(/```json|```/g, "").trim();
    const illnesses = JSON.parse(clean);

    res.json({ illnesses });

  } catch (error) {
    console.error(error);
    res.json({
      warning: "The AI service failed, so local fallback results were used.",
      illnesses: localMatches(req.body.symptoms || "")
    });
  }
});

app.listen(PORT, () => {
  console.log(`App running on http://localhost:${PORT}`);
});
