
import { useState, useEffect, useRef } from "react";
import {
  Send,
  Bot,
  User,
  Sparkles,
  LoaderCircle
} from "lucide-react";

function ChatWindow({
  messages,
  onSend,
  loading,
  sessionActive,
  source
}) {
  const [question, setQuestion] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!question.trim() || loading || !sessionActive) {
      return;
    }

    onSend(question.trim());
    setQuestion("");
  };

  return (
    <section className="chat-section">

      <div className="chat-header">
        <div>
          <h3>AI Assistant</h3>
          <span>
            {sessionActive ? `Source: ${source}` : "No source loaded"}
          </span>
        </div>

        <div className="online-status">
          <span className="status-dot"></span>
          Gemini AI
        </div>
      </div>

      <div className="messages-area">

        {!sessionActive && messages.length === 0 && (
          <div className="empty-chat">
            <div className="empty-icon">
              <Sparkles size={30} />
            </div>

            <h2>Your AI learning companion</h2>

            <p>
              Load a YouTube video, PDF or text document
              to start asking questions.
            </p>

            <div className="suggestion-list">
              <span>Summarize this content</span>
              <span>Explain important concepts</span>
              <span>Generate interview questions</span>
            </div>
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`message-row ${message.role}`}
          >
            <div className={`message-avatar ${message.role}`}>
              {message.role === "user" ? (
                <User size={18} />
              ) : (
                <Bot size={18} />
              )}
            </div>

            <div className="message-content">
              <span className="message-author">
                {message.role === "user" ? "You" : "AI Assistant"}
              </span>

              <div className="message-bubble">
                {message.content}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="message-row assistant">
            <div className="message-avatar assistant">
              <Bot size={18} />
            </div>

            <div className="message-content">
              <span className="message-author">AI Assistant</span>

              <div className="message-bubble typing">
                <LoaderCircle size={17} className="spin" />
                Thinking...
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <form className="chat-input-area" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder={
            sessionActive
              ? "Ask anything about your content..."
              : "Load a source to start chatting..."
          }
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={!sessionActive || loading}
        />

        <button
          type="submit"
          disabled={!question.trim() || !sessionActive || loading}
        >
          <Send size={19} />
        </button>
      </form>

      <p className="chat-footer">
        AI can make mistakes. Verify important information.
      </p>

    </section>
  );
}

export default ChatWindow;
