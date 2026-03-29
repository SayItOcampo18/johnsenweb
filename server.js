import express from "express";
import dotenv from "dotenv";
import fetch from "node-fetch";
import path from "path";
import { fileURLToPath } from "url";
import pool, { initDb } from "./db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
app.use(express.json());

// Deployment Health Check (Verifies the server is binding to the port)
app.get("/health", (req, res) => res.status(200).json({ status: "ok" }));

// Helper: Get or create user
const getOrCreateUserId = async (name) => {
  if (!name || name.trim() === "") return null;
  const username = name.trim();
  const res = await pool.query("INSERT INTO users (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id", [username]);
  return res.rows[0].id;
};

// Part 1: GET Request - All moods
app.get("/moods", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT m.*, u.name as user_name 
      FROM mood_entries m 
      LEFT JOIN users u ON m.user_id = u.id 
      ORDER BY m.timestamp DESC
    `);
    res.status(200).json(result.rows);
  } catch (err) {
    console.error("Moods fetch error", err);
    res.status(500).json({ error: "Failed to fetch moods." });
  }
});

// Part 1: POST Request - Submit mood
app.post("/mood", async (req, res) => {
  const { mood, userName } = req.body;
  
  if (!mood || mood.trim() === "") {
    return res.status(400).json({ error: "Mood cannot be empty" });
  }

  try {
    const userId = await getOrCreateUserId(userName || "Anonymous");
    const result = await pool.query(
      "INSERT INTO mood_entries (user_id, mood) VALUES ($1, $2) RETURNING *",
      [userId, mood]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Mood save error", err);
    res.status(500).json({ error: "Failed to save mood." });
  }
});

// --- EXISTING AI CHAT ENDPOINT ---
app.post("/api/chat", async (req, res) => {
  const { messages, prompt, userName } = req.body;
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
    
    const reply = data.choices?.[0]?.message?.content || "No response.";

    // Send the reply INSTANTLY so the user doesn't wait for the database
    res.json({ reply });

    // Background task: Save to database (without blocking the client)
    setTimeout(async () => {
      try {
        const userText = prompt || (chatMessages[chatMessages.length - 1].role === "user" ? chatMessages[chatMessages.length - 1].content : "Conversation");
        const userId = await getOrCreateUserId(userName || "Chat User");
        await pool.query(
          "INSERT INTO ai_response (user_id, prompt, response) VALUES ($1, $2, $3)",
          [userId, userText, reply]
        );
        console.log(">>> Background: AI interaction saved to DB.");
      } catch (dbErr) {
        console.error(">>> Background DB Error (AI interactions):", dbErr.message);
      }
    }, 0);

  } catch (err) {
    console.error(">>> Chat error:", err);
    res.status(500).json({ reply: "Aria is currently resting. Please try again in 30 seconds." });
  }
});

// Serve frontend in production
app.use(express.static(path.join(__dirname, "dist")));

// Catch-all route to serve index.html for Vue Router (SPA)
app.use((req, res) => {
  const indexPath = path.join(__dirname, "dist", "index.html");
  res.sendFile(indexPath);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  console.log(`>>> Server sequence starting on port ${PORT}...`);
  try {
    if (process.env.DATABASE_URL) {
      await initDb();
      console.log(">>> Database connected successfully.");
    } else {
      console.warn(">>> WARNING: DATABASE_URL not found. Database features will be disabled.");
    }
    console.log(`>>> MindCare is LIVE at http://localhost:${PORT}`);
  } catch (err) {
    console.error(">>> CRITICAL ERROR during startup:", err.message);
  }
});

// Prevent silent crashes in production
process.on("unhandledRejection", (reason, promise) => {
  console.error(">>> UNHANDLED REJECTION at:", promise, "reason:", reason);
});

process.on("uncaughtException", (err) => {
  console.error(">>> UNCAUGHT EXCEPTION:", err);
});