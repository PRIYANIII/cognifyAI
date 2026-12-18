import {
  MessageSquare,
  Video,
  FileText,
  Plus,
  Sparkles
} from "lucide-react";
function Sidebar({ activeTab, setActiveTab, onNewChat }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Sparkles size={22} />
        </div>
        <div>
          <h2>Cognify</h2>
          <span>AI Learning Assistant</span>
        </div>
      </div>

      <button className="new-chat-btn" onClick={onNewChat}>
        <Plus size={18} />
        New Chat
      </button>

      <p className="sidebar-label">WORKSPACE</p>

      <button
        className={`nav-item ${activeTab === "youtube" ? "active" : ""}`}
        onClick={() => setActiveTab("youtube")}
      >
        <Video  size={19} />
        YouTube Chat
      </button>

      <button
        className={`nav-item ${activeTab === "pdf" ? "active" : ""}`}
        onClick={() => setActiveTab("pdf")}
      >
        <FileText size={19} />
        PDF Chat
      </button>

      <button
        className={`nav-item ${activeTab === "text" ? "active" : ""}`}
        onClick={() => setActiveTab("text")}
      >
        <MessageSquare size={19} />
        Text Chat
      </button>

      <div className="sidebar-bottom">
        <div className="profile">
          <div className="avatar">AI</div>
          <div>
            <strong>Cognify</strong>
            <span>Powered by Gemini</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
