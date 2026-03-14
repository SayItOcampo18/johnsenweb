import express from "express";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const app = express();
app.use(express.json());

app.post("/api/chat", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ reply: "Prompt is required." });
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [{ role: "user", content: prompt }]
      })
    });

    const data = await response.json();
    console.log("Groq response:", data);

    if (!response.ok) {
      return res.status(response.status).json({
        reply: data.error?.message || "Groq API request failed."
      });
    }

    res.json({
      reply: data.choices?.[0]?.message?.content || "No response from Groq."
    });
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ reply: "Error connecting to Groq API." });
  }
});

app.listen(3001, () => {
  console.log("Backend running on http://localhost:3001");
});