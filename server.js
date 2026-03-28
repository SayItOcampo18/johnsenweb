import express from "express";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const app = express();
app.use(express.json());

// --- LAB 9 DATABASE MOCK ---
let moods = [
  { id: 1, mood: "calm", timestamp: new Date().toISOString() },
  { id: 2, mood: "happy", timestamp: new Date().toISOString() }
];

// Part 1: GET Request
app.get("/moods", (req, res) => {
  console.log("GET /moods requested (Fixed)");
  res.status(200).json(moods);
});

// Part 1: POST Request
app.post("/mood", (req, res) => {
  const { mood } = req.body;
  
  // Part 2: Edge Cases (Validation)
  if (!mood || mood.trim() === "") {
    console.log("POST /mood: Empty input rejected");
    return res.status(400).json({ error: "Mood cannot be empty" });
  }

  if (mood.length > 20) {
    console.log("POST /mood: Long input rejected");
    return res.status(400).json({ error: "Mood is too long (max 20 chars)" });
  }

  const newMood = {
    id: moods.length + 1,
    mood: mood,
    timestamp: new Date().toISOString()
  };
  
  moods.push(newMood);
  console.log(`POST /mood: Added "${mood}"`);
  res.status(201).json(newMood);
});

// Part 3: Negative Testing (Handle unknown routes)
// Express does this by default (404), but we can log it
app.use((req, res, next) => {
  if (!req.route) {
    console.log(`404: Invalid endpoint accessed: ${req.url}`);
  }
  next();
});

// --- EXISTING AI CHAT ENDPOINT ---
app.post("/api/chat", async (req, res) => {
  const { messages, prompt } = req.body;
  let chatMessages = messages && Array.isArray(messages) ? messages : (prompt ? [{ role: "user", content: prompt }] : null);

  if (!chatMessages) return res.status(400).json({ reply: "No messages provided." });

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: chatMessages,
        temperature: 0.8,
        max_tokens: 512,
      }),
    });

    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ reply: data.error?.message || "Groq API failed." });
    
    res.json({ reply: data.choices?.[0]?.message?.content || "No response." });
  } catch (err) {
    res.status(500).json({ reply: "Server error connecting to Groq." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Lab 9 Server running on http://localhost:${PORT}`);
});