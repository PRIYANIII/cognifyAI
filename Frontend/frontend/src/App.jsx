
import { useState } from "react";
import { AlertCircle, Sparkles } from "lucide-react";

import Sidebar from "./components/Sidebar";
import SourcePanel from "./components/SourcePanel";
import ChatWindow from "./components/ChatWindow";

import {
  loadYouTube,
  uploadPDF,
  loadText,
  sendMessage
} from "./services/api";

import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState("youtube");

  const [sessionId, setSessionId] = useState(null);
  const [source, setSource] = useState("");

  const [messages, setMessages] = useState([]);

  const [processing, setProcessing] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);

  const [error, setError] = useState("");

  // --------------------------------
  // LOAD YOUTUBE / PDF / TEXT
  // --------------------------------

  const handleLoad = async (data) => {
    setProcessing(true);
    setError("");

    try {
      let result;

      if (activeTab === "youtube") {
        result = await loadYouTube(data.url);
      } else if (activeTab === "pdf") {
        result = await uploadPDF(data.file);
      } else {
        result = await loadText(data.text);
      }

      setSessionId(result.session_id);
      setSource(result.source);

      setMessages([
        {
          role: "assistant",
          content: `Your content has been processed successfully! I have indexed ${result.total_chunks} chunks. You can now ask me questions about ${result.source}.`
        }
      ]);

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Something went wrong while processing your content."
      );
    } finally {
      setProcessing(false);
    }
  };

  // --------------------------------
  // SEND CHAT MESSAGE
  // --------------------------------

  const handleSend = async (question) => {
    if (!sessionId) return;

    setError("");

    const userMessage = {
      role: "user",
      content: question
    };

    setMessages((prev) => [...prev, userMessage]);
    setChatLoading(true);

    try {
      const result = await sendMessage(sessionId, question);

      const aiMessage = {
        role: "assistant",
        content: result.answer
      };

      setMessages((prev) => [...prev, aiMessage]);

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Failed to get response from AI."
      );
    } finally {
      setChatLoading(false);
    }
  };

  // --------------------------------
  // RESET WORKSPACE
  // --------------------------------

  const handleNewChat = () => {
    setSessionId(null);
    setSource("");
    setMessages([]);
    setError("");
    setActiveTab("youtube");
  };

  return (
    <div className="app-layout">

      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewChat={handleNewChat}
      />

      <main className="main-content">

        <header className="top-header">
          <div>
            <h1>Cognify</h1>
            <p>Understand anything with AI.</p>
          </div>

          <div className="header-badge">
            <Sparkles size={15} />
            Powered by Gemini
          </div>
        </header>

        {error && (
          <div className="error-message">
            <AlertCircle size={18} />
            <span>{error}</span>
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        <div className="workspace">

          <div className="left-panel">
            <SourcePanel
              activeTab={activeTab}
              onLoad={handleLoad}
              loading={processing}
              sessionActive={!!sessionId}
            />
          </div>

          <div className="right-panel">
            <ChatWindow
              messages={messages}
              onSend={handleSend}
              loading={chatLoading}
              sessionActive={!!sessionId}
              source={source}
            />
          </div>

        </div>

      </main>
    </div>
  );
}

export default App;
