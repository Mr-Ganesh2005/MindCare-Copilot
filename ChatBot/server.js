const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { GoogleGenAI } = require("@google/genai");

dotenv.config();

const app = express();
const PORT = 5001;

app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.get("/", (req, res) => {
  res.send("MindCare Copilot backend is running!");
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        error: "Message is required",
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: message,
      config: {
        systemInstruction:
          "You are MindCare Copilot, a supportive AI mental wellness companion. " +
          "Be empathetic, calm, respectful, and encouraging. " +
          "Do not claim to be a doctor or therapist. " +
          "For serious or immediate safety concerns, encourage the user " +
          "to contact a qualified professional or appropriate emergency service.",
      },
    });

    res.json({
      reply: response.text,
    });
  } catch (error) {
    console.error("Gemini API error:", error);

    res.status(500).json({
      error: "Unable to get a response from MindCare Copilot.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`MindCare backend running on http://localhost:${PORT}`);
});
