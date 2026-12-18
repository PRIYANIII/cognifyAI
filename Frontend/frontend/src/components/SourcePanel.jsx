
import { useState } from "react";
import {
  Video,
  FileText,
  Type,
  Link,
  UploadCloud,
  LoaderCircle,
  Sparkles
} from "lucide-react";

function SourcePanel({
  activeTab,
  onLoad,
  loading,
  sessionActive
}) {
  const [url, setUrl] = useState("");
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (activeTab === "youtube") {
      onLoad({ url });
    } else if (activeTab === "pdf") {
      onLoad({ file });
    } else {
      onLoad({ text });
    }
  };

  const config = {
    youtube: {
      title: "Chat with YouTube",
      description: "Paste a video URL and start asking questions.",
      icon: <Video size={24} />,
      button: "Process Video"
    },
    pdf: {
      title: "Chat with PDF",
      description: "Upload your PDF document to understand its content.",
      icon: <FileText size={24} />,
      button: "Process PDF"
    },
    text: {
      title: "Chat with Text",
      description: "Paste your notes or any content to start chatting.",
      icon: <Type size={24} />,
      button: "Process Text"
    }
  };

  const current = config[activeTab];

  return (
    <div className="source-panel">
      <div className="source-heading">
        <div className="source-icon">{current.icon}</div>

        <div>
          <h2>{current.title}</h2>
          <p>{current.description}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {activeTab === "youtube" && (
          <div className="input-group">
            <label>YouTube Video URL</label>

            <div className="input-with-icon">
              <Link size={18} />
              <input
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
              />
            </div>
          </div>
        )}

        {activeTab === "pdf" && (
          <div className="input-group">
            <label>Upload your PDF</label>

            <label className="upload-box">
              <UploadCloud size={32} />
              <strong>
                {file ? file.name : "Click to upload PDF"}
              </strong>
              <span>PDF files only · Maximum 15 MB</span>

              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) =>
                  setFile(e.target.files?.[0] || null)
                }
                required
              />
            </label>
          </div>
        )}

        {activeTab === "text" && (
          <div className="input-group">
            <label>Your Content</label>

            <textarea
              className="source-textarea"
              placeholder="Paste your notes, study material or any text here..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
            />
          </div>
        )}

        <button
          className="process-btn"
          type="submit"
          disabled={
            loading ||
            (activeTab === "youtube" && !url.trim()) ||
            (activeTab === "pdf" && !file) ||
            (activeTab === "text" && !text.trim())
          }
        >
          {loading ? (
            <>
              <LoaderCircle className="spin" size={18} />
              Processing...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              {current.button}
            </>
          )}
        </button>
      </form>

      {sessionActive && (
        <div className="ready-message">
          <Sparkles size={16} />
          Content processed. You can start chatting!
        </div>
      )}
    </div>
  );
}

export default SourcePanel;
