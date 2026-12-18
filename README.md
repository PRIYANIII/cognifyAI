# Cognify AI – AI-Powered YouTube & Document Chatbot

**Your Content. Your Questions. Intelligent Answers.**

Cognify AI is a full-stack AI-powered learning assistant that allows users to interact with YouTube videos, PDF documents, and custom text using natural language.

It uses Retrieval-Augmented Generation (RAG) with LangChain, embeddings, FAISS, and Google Gemini to provide context-aware answers based on user-provided content.

## Features

- **YouTube Chatbot:** Paste a YouTube URL and ask questions about its transcript.
- **PDF Chatbot:** Upload PDF documents and interact with their content.
- **Text Chatbot:** Paste custom notes or study material and ask questions.
- **AI-powered Question Answering:** Generate context-aware answers using RAG.
- **Semantic Search:** Retrieve relevant document chunks using embeddings and FAISS.
- **Session-based Conversations:** Maintain separate content contexts using session IDs.
- **Interactive Interface:** React-based dashboard with separate YouTube, PDF, and Text modes.

## Tech Stack

| Category | Technology |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Python, FastAPI |
| LLM | Google Gemini |
| LLM Model | gemini-3.8-flash |
| Embedding Model | models/gemini-embedding-001 |
| Embedding Integration | GoogleGenerativeAIEmbeddings |
| Vector Database | FAISS |
| AI Framework | LangChain |
| PDF Processing | PyPDFLoader |
| YouTube Transcript | youtube-transcript-api |
| API Communication | Axios |
| Deployment | Vercel and Render |

## System Architecture

Cognify AI follows a Retrieval-Augmented Generation (RAG) architecture that combines document ingestion, semantic retrieval, and LLM-based response generation.

The system accepts three types of input: YouTube transcripts, PDF documents, and custom text.

![Cognify AI - RAG System Architecture](docs/architecture.webp)

### Architecture Workflow

1. **User Input:** Users interact with the application through the React frontend.
2. **Data Ingestion:** Users provide a YouTube URL, upload a PDF, or enter custom text.
3. **Backend Processing:** FastAPI receives requests and manages content processing.
4. **Content Extraction:** Text is extracted from the selected source.
5. **Text Chunking:** RecursiveCharacterTextSplitter divides content into smaller overlapping chunks.
6. **Embedding Generation:** The embedding model converts text chunks into numerical vectors.
7. **Vector Storage:** FAISS stores the generated embeddings.
8. **Semantic Retrieval:** The retriever finds relevant chunks based on the user's question.
9. **Prompt Construction:** PromptTemplate combines the retrieved context with the user's question.
10. **Response Generation:** Google Gemini generates a context-aware answer.
11. **Frontend Display:** The generated response is returned to the React frontend and displayed to the user.

## How RAG Works

Cognify AI uses Retrieval-Augmented Generation (RAG) to generate answers based on user-provided content.

1. The user provides a YouTube video, PDF, or custom text.
2. The backend extracts the content.
3. RecursiveCharacterTextSplitter divides the content into smaller chunks.
4. Google Gemini Embeddings converts text chunks into numerical vectors.
5. FAISS stores the vectors and enables similarity search.
6. The retriever finds the most relevant chunks for the user's question.
7. LangChain PromptTemplate combines the retrieved context and question.
8. Gemini Flash generates a context-aware answer.

## Project Structure

```text
Cognify-AI/
│
├── Backend/
│   ├── main.py
│   ├── requirements.txt
│   └── .env
│
├── Frontend/
│   └── frontend/
│       ├── public/
│       ├── src/
│       │   ├── components/
│       │   │   ├── Sidebar.jsx
│       │   │   ├── ChatWindow.jsx
│       │   │   └── SourcePanel.jsx
│       │   ├── services/
│       │   │   └── api.js
│       │   ├── App.jsx
│       │   ├── App.css
│       │   ├── index.css
│       │   └── main.jsx
│       ├── package.json
│       └── vite.config.js
│
├── docs/
│   └── architecture.webp
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Python 3.10 or higher
- Node.js and npm
- Google Gemini API key
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Cognify-AI
```

### 2. Backend Setup

```bash
cd Backend

python -m venv venv

# Windows
venv\Scripts\activate

pip install -r requirements.txt
```

Create a `.env` file inside the Backend folder:

```env
GOOGLE_API_KEY=your_google_api_key
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend/frontend

npm install
npm install axios lucide-react
```

Create a `.env` file:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/youtube/load` | Fetch and process YouTube transcript |
| POST | `/document/upload` | Upload and process PDF |
| POST | `/text/load` | Process custom text |
| POST | `/chat` | Ask questions about loaded content |
| GET | `/` | Check backend status |

## Environment Variables

Backend `.env`:

```env
GOOGLE_API_KEY=your_google_api_key
```

Frontend `.env`:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Never commit API keys or `.env` files to GitHub.

## Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |

Configure the frontend API URL with the deployed Render backend URL and configure backend CORS to allow the deployed Vercel domain.

## Future Improvements

- Persistent chat history
- Multiple document management
- Source citations and page references
- Markdown-formatted AI responses
- Conversational memory
- Streaming AI responses
- MCQ and interview-question generation
- Improved YouTube transcript retrieval
- User authentication

## Learning Outcomes

Through this project, I explored:

- Retrieval-Augmented Generation (RAG)
- LangChain components and LCEL chains
- Document loading and text chunking
- Embeddings and semantic similarity search
- Vector databases using FAISS
- Prompt engineering
- LLM integration using Gemini
- REST API development using FastAPI
- React and Python frontend-backend integration

---

**Built with React.js, Python, LangChain, FAISS, and Google Gemini.**