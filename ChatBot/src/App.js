import React, { useState } from "react";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi! I'm MindCare Copilot. I'm here to listen. How are you feeling today?"
    }
  ]);

  const sendMessage = async () => {
  const text = message.trim();

  if (!text) return;

  // Show user's message immediately
  setMessages((prev) => [
    ...prev,
    { sender: "user", text }
  ]);

  setMessage("");

  // Temporary loading message
  setMessages((prev) => [
    ...prev,
    { sender: "bot", text: "MindCare is thinking... 💙" }
  ]);

  try {
    const response = await fetch("http://localhost:5001/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: text
      })
    });

    const data = await response.json();

    // Replace loading message with actual Gemini response
    setMessages((prev) => [
      ...prev.slice(0, -1),
      {
        sender: "bot",
        text: data.reply || "I'm sorry, I couldn't generate a response."
      }
    ]);
  } catch (error) {
    console.error("Frontend error:", error);

    setMessages((prev) => [
      ...prev.slice(0, -1),
      {
        sender: "bot",
        text: "I'm having trouble connecting right now. Please try again. 💙"
      }
    ]);
  }
};

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      sendMessage();
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>MindCare Copilot</h1>
          <p>Your AI companion for mindful conversations</p>
        </div>

        <div className="status">
          <span className="status-dot"></span>
          Online
        </div>
      </header>

      <main className="chat-container">
        <div className="messages">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`message-row ${
                msg.sender === "user" ? "user" : "bot"
              }`}
            >
              <div className="message">{msg.text}</div>
            </div>
          ))}
        </div>

        <div className="input-area">
          <input
            type="text"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tell me how you're feeling..."
          />

          <button onClick={sendMessage}>Send</button>
        </div>
      </main>

      <footer>
        MindCare Copilot is an AI companion and not a replacement for
        professional care.
      </footer>
    </div>
  );
}

export default App;
