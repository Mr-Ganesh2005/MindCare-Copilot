const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const { GoogleGenAI } = require("@google/genai");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "MindCare Copilot backend is running!",
  });
});

// Chat API
// Chat API
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        error: "Message is required",
      });
    }

    const config = {
      systemInstruction:
        "You are MindCare Copilot, a supportive AI mental wellness companion. " +
        "Be empathetic, calm, respectful, and encouraging. " +
        "Do not claim to be a doctor or therapist. " +
        "For serious or immediate safety concerns, encourage the user " +
        "to contact a qualified professional or appropriate emergency service.",
    };

    let response;

    // First try the main model
    try {
      console.log("Trying Gemini 3.6 Flash...");

      response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: message,
        config,
      });

      console.log("Gemini 3.6 Flash succeeded.");
    } catch (error) {
      console.error("Gemini 3.6 Flash failed:", error);

      // Fallback model
      console.log("Trying Gemini 2.5 Flash-Lite...");

      response = await ai.models.generateContent({
        model: "gemini-2.5-flash-lite",
        contents: message,
        config,
      });

      console.log("Gemini 2.5 Flash-Lite succeeded.");
    }

    res.json({
      reply:
        response.text ||
        "I'm sorry, I couldn't generate a response right now.",
    });
  } catch (error) {
    console.error("Gemini API error:", error);

    res.status(500).json({
      error: "Unable to get a response from MindCare Copilot.",
    });
  }
});
// Serve React production build
const buildPath = path.join(__dirname, "build");

app.use(express.static(buildPath));

app.use((req, res, next) => {
  if (req.method === "GET" && !req.path.startsWith("/api")) {
    return res.sendFile(path.join(buildPath, "index.html"));
  }

  next();
});

app.listen(PORT, () => {
  console.log(`MindCare Copilot running on port ${PORT}`);
});
