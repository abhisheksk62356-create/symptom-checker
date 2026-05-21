import json
import os
import urllib.error
import urllib.request

from flask import Flask, jsonify, request, send_from_directory


app = Flask(__name__, static_folder=".", static_url_path="")


def local_matches(symptoms_text):
    text = symptoms_text.lower()
    rules = [
        {
            "name": "Common Cold",
            "keywords": ["cough", "sore throat", "runny nose", "sneezing", "fatigue"],
            "why": "Cold-like symptoms often include cough, sore throat, runny nose, and tiredness.",
            "advice": "Rest, drink fluids, and consider seeing a doctor if symptoms worsen or last several days."
        },
        {
            "name": "Flu",
            "keywords": ["fever", "body aches", "headache", "fatigue", "chills"],
            "why": "Fever, body aches, headache, and fatigue can occur with flu-like illness.",
            "advice": "Rest, hydrate, and contact a clinician promptly if symptoms are severe or you are high-risk."
        },
        {
            "name": "Migraine or Tension Headache",
            "keywords": ["headache", "dizziness", "nausea", "light sensitivity"],
            "why": "Headache with dizziness or nausea can happen with migraine or tension-type headaches.",
            "advice": "Rest in a quiet place and seek urgent care for sudden, severe, or unusual headache."
        },
        {
            "name": "Stomach Upset",
            "keywords": ["nausea", "vomiting", "stomach", "diarrhea"],
            "why": "Nausea, vomiting, stomach discomfort, or diarrhea can point to digestive irritation or infection.",
            "advice": "Sip fluids and seek medical care if dehydration, severe pain, or persistent symptoms occur."
        },
        {
            "name": "Urgent Symptom: Chest Pain",
            "keywords": ["chest pain", "shortness of breath", "pressure"],
            "why": "Chest pain or breathing trouble can sometimes signal an urgent medical problem.",
            "advice": "Seek urgent medical care now, especially with shortness of breath, sweating, or pain spreading to arm or jaw."
        }
    ]

    scored = []
    for rule in rules:
        score = sum(1 for keyword in rule["keywords"] if keyword in text)
        if score:
            scored.append((score, rule))

    if not scored:
        return [{
            "name": "General Symptom Review",
            "match": "Low",
            "why": "The symptoms are not specific enough to match the common patterns in this checker.",
            "advice": "Track your symptoms and speak with a qualified doctor for personal medical advice."
        }]

    scored.sort(key=lambda item: item[0], reverse=True)
    illnesses = []
    for score, rule in scored[:3]:
        match = "High" if score >= 3 else "Medium" if score == 2 else "Low"
        illnesses.append({
            "name": rule["name"],
            "match": match,
            "why": rule["why"],
            "advice": rule["advice"]
        })

    return illnesses


def claude_matches(symptoms_text):
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    if not api_key:
        return None

    prompt = f"""
You are a helpful medical information assistant.
A patient says: "{symptoms_text}"

List 3 possible illnesses that match these symptoms.
Reply ONLY with a JSON array. No extra text, no markdown.
Each item must have: name, match, why, advice.
"match" must be one of: High, Medium, Low.
This is general information only and not a diagnosis.
"""

    body = json.dumps({
        "model": "claude-sonnet-4-20250514",
        "max_tokens": 1000,
        "messages": [{"role": "user", "content": prompt}]
    }).encode("utf-8")

    req = urllib.request.Request(
        "https://api.anthropic.com/v1/messages",
        data=body,
        headers={
            "Content-Type": "application/json",
            "x-api-key": api_key,
            "anthropic-version": "2023-06-01"
        },
        method="POST"
    )

    with urllib.request.urlopen(req, timeout=30) as response:
        payload = json.loads(response.read().decode("utf-8"))

    raw_text = "".join(
        block.get("text", "")
        for block in payload.get("content", [])
        if block.get("type") == "text"
    )
    clean = raw_text.replace("```json", "").replace("```", "").strip()
    return json.loads(clean)


@app.route("/")
def home():
    return send_from_directory(".", "index.html")


@app.route("/check-symptoms", methods=["POST"])
def check_symptoms():
    symptoms = (request.json or {}).get("symptoms", "").strip()
    if not symptoms:
        return jsonify({"error": "Symptoms are required"}), 400

    try:
        illnesses = claude_matches(symptoms) or local_matches(symptoms)
        return jsonify({"illnesses": illnesses})
    except (urllib.error.URLError, urllib.error.HTTPError, json.JSONDecodeError) as error:
        app.logger.exception("AI symptom check failed")
        return jsonify({
            "warning": "The AI service failed, so local fallback results were used.",
            "illnesses": local_matches(symptoms)
        })


if __name__ == "__main__":
    app.run(debug=True, port=5000)
