// ⚠️ Option A: API key is visible in frontend (use for demo/local)
const API_KEY = "YOUR_API_KEY_HERE";
const MODEL = "gemini-flash-latest";

const jokes = [
  "Why do programmers prefer dark mode? Because light attracts bugs! 🐛",
  "A SQL query walks into a bar and asks: 'Can I join you?' 🍻",
  "Why did the developer go broke? Because they used up all their cache 💸",
  "There are 10 types of people: those who understand binary and those who don’t 😄",
  "I told my computer I needed a break… it said 'No problem, I’ll go to sleep.' 😴"
];

const topicEl = document.getElementById("topic");
const wordCountEl = document.getElementById("wordCount");
const generateBtn = document.getElementById("generateBtn");

const loadingEl = document.getElementById("loading");
const jokeEl = document.getElementById("joke");

const resultBox = document.getElementById("resultBox");
const resultEl = document.getElementById("result");
const errorEl = document.getElementById("error");

const copyBtn = document.getElementById("copyBtn");

function buildPrompt(topic, wordCount) {
  return `
Write a detailed, engaging recipe blog on: "${topic}".
Target length: ${wordCount} words (keep it close).

Use headings:
1) Introduction
2) Ingredients (with quantities)
3) Step-by-step Instructions
4) Tips for Best Results
5) Variations/Substitutions
6) Serving & Storage
7) Nutrition (approximate)
8) Conclusion

Keep it beginner-friendly, creative, and blog-like.
`;
}

function showError(msg) {
  errorEl.textContent = msg;
}

function randomJoke() {
  return jokes[Math.floor(Math.random() * jokes.length)];
}

async function generateBlog() {
  showError("");
  resultBox.classList.add("hidden");
  resultEl.textContent = "";

  const topic = topicEl.value.trim();
  const wordCount = wordCountEl.value;

  if (!topic) {
    showError("Please enter a recipe topic.");
    return;
  }

  // show loading + joke
  loadingEl.classList.remove("hidden");
  jokeEl.textContent = randomJoke();
  generateBtn.disabled = true;
  generateBtn.textContent = "Generating...";

  const prompt = buildPrompt(topic, wordCount);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const raw = await res.text();           // read once
    console.log("STATUS:", res.status);
    console.log("RAW RESPONSE:", raw);

    if (!res.ok) {
      // try to show real error message from server
      let msg = `HTTP ${res.status}`;
      try {
        const errJson = JSON.parse(raw);
        msg = errJson?.error?.message || msg;
      } catch {}
      throw new Error(msg);
    }

    const data = JSON.parse(raw);
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    resultEl.textContent = text || "No content generated.";
    resultBox.classList.remove("hidden");
  } catch (err) {
    showError("Error: " + err.message);
  } finally {
    loadingEl.classList.add("hidden");
    generateBtn.disabled = false;
    generateBtn.textContent = "Generate Blog ✨";
  }
}




generateBtn.addEventListener("click", generateBlog);

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(resultEl.textContent);
    copyBtn.textContent = "Copied ✅";
    setTimeout(() => (copyBtn.textContent = "Copy"), 1200);
  } catch {
    alert("Copy failed. Please copy manually.");
  }
});
