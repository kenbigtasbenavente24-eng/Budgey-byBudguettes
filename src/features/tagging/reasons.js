// Saved values stay Need/Reward/Want so old entries and the recap keep working.
export const REASONS = [
  { label: "Must-have", value: "Need", key: "need", hint: "I needed it." },
  { label: "Nice-to-have", value: "Reward", key: "reward", hint: "It helps, but I could skip it." },
  { label: "Just because", value: "Want", key: "want", hint: "I wanted it." },
];
export const reasonLabel = (v) => REASONS.find((r) => r.value === v)?.label ?? v;

export const TILES = {
  Emotion: ["Treat myself", "Stressed or down", "Feeling good", "Bored"],
  Situation: ["Bargain", "With friends", "Got curious", "Gift or occasion"],
};
