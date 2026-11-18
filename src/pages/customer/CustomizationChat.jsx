
import React, { useState } from "react";
import { Send, MessageCircle, User, Bot } from "lucide-react";

function CustomizationChat() {
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "bot",
      text: "Hello! 🧸 Welcome to TeddyLove. How can I help you customize your teddy bear?",
    },
  ]);

  const handleSend = (e) => {
    e.preventDefault();

    if (!message.trim()) return;

    const newMessage = {
      id: Date.now(),
      sender: "user",
      text: message,
    };

    setMessages((prev) => [...prev, newMessage]);
    setMessage("");
  };

  return (
    <div className="custom-chat-page">
      <div className="custom-chat-container">
        <div className="custom-chat-header">
          <div className="chat-header-icon">
            <MessageCircle size={25} />
          </div>

          <div>
            <h2>Teddy Customization Chat</h2>
            <p>Let's create your special teddy bear ❤️</p>
          </div>
        </div>

        <div className="custom-chat-messages">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`chat-message ${msg.sender}`}
            >
              <div className="chat-avatar">
                {msg.sender === "bot" ? (
                  <Bot size={18} />
                ) : (
                  <User size={18} />
                )}
              </div>

              <div className="chat-message-text">
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        <form className="custom-chat-input" onSubmit={handleSend}>
          <input
            type="text"
            placeholder="Tell us how you want your teddy..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <button type="submit">
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}

export default CustomizationChat;
