// Talks to the Budgey backend (FastAPI). The backend is stateless: it never
// stores photos or embeddings, so the app keeps those in the browser/device.
import { MODEL_CLASS_TO_CATEGORY } from "./categories";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
 
// Calls the backend and reads the JSON answer.
// Takes: the path and fetch options. Returns: a promise of the data.
// Side effects: network request; throws if the backend answers with an error.
async function request(path, options) {
  const res = await fetch(`${API_URL}${path}`, options);
  if (!res.ok) {
    throw new Error(`Backend ${path} failed (${res.status})`);
  }
  return res.json();
}
 
// Send a photo (data URL from the camera) to the classifier.
// Returns { model, category, confidence } where category is one of the model's
// classes: clothing, drinks, food, others, shoes. Low-confidence photos come
// back as "others" (the server applies the 0.85 threshold).
// Side effects: uploads the photo to the backend.
export async function classifyPhoto(dataUrl) {
  const blob = await (await fetch(dataUrl)).blob();
  const form = new FormData();
  form.append("file", blob, "photo.jpg");
  return request("/v1/classify", { method: "POST", body: form });
}
 
// What the tag screen needs from the classifier:
//   category    app category to fill in, or null when there is nothing to suggest
//   confidence  0 to 1
// The server already turns low-confidence photos into "others", so there is
// no threshold check here.
// Takes: a photo data URL. Returns: a promise of { category, others, confidence }.
export async function classifyForTag(dataUrl) {
  const { category, confidence } = await classifyPhoto(dataUrl);
  return {
    category: MODEL_CLASS_TO_CATEGORY[category] ?? null, // names come from categories.js
    others: category === "others", // the model says: none of the listed categories
    confidence,
  };
}
 
// Ask the backend for the spending forecast (the next 4 weeks). `body` comes from
// buildForecastRequest() in forecast.js: { weekly_totals, horizon, target_weekly }.
// Returns { method, weeks_used, forecast, forecast_avg_weekly, lower, upper,
// target_weekly, verdict } where verdict is "warn" or "keep_it_up".
// Side effects: network request.
export function getForecast(body) {
  return request("/v1/forecast", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

// Compare an embedding with stored ones: candidates = [{ id, embedding }].
// Returns { matched, matches: [{ id, score }], threshold }.
// Not used by the app yet.
export function matchEmbedding(embedding, candidates, { topK = 3 } = {}) {
  return request("/v1/match", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ embedding, candidates, top_k: topK }),
  });
}