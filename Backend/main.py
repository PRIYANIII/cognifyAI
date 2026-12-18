
import os
import re
import uuid
import tempfile
from pathlib import Path

from dotenv import load_dotenv

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from youtube_transcript_api import YouTubeTranscriptApi

from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_google_genai import (
    GoogleGenerativeAIEmbeddings,
    ChatGoogleGenerativeAI
)
from langchain_community.vectorstores import FAISS
from langchain_community.document_loaders import PyPDFLoader

from langchain_core.prompts import PromptTemplate
from langchain_core.runnables import (
    RunnableParallel,
    RunnablePassthrough,
    RunnableLambda
)
from langchain_core.output_parsers import StrOutputParser


# --------------------------------------------------
# 1. CONFIGURATION
# --------------------------------------------------

load_dotenv()

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

if not GOOGLE_API_KEY:
    raise ValueError("Please set GOOGLE_API_KEY in your .env file.")

app = FastAPI(title="Cognify API")

# Allow React frontend to communicate with FastAPI

FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:5173"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        FRONTEND_URL
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# --------------------------------------------------
# 2. INITIALIZE GEMINI AND EMBEDDINGS
# --------------------------------------------------

embeddings = GoogleGenerativeAIEmbeddings(
    model="models/gemini-embedding-001",
    google_api_key=GOOGLE_API_KEY
)

llm = ChatGoogleGenerativeAI(
    model="gemini-3.8-flash",
    temperature=0.2,
    google_api_key=GOOGLE_API_KEY
)


# --------------------------------------------------
# 3. GLOBAL STORAGE
# --------------------------------------------------

# Each uploaded YouTube video, PDF or text gets
# its own session and FAISS vector store.

sessions = {}


def processing_error_message(error: Exception) -> str:
    """Return an actionable, safe error message for upstream AI failures."""
    message = str(error)
    lower_message = message.lower()

    if any(marker in lower_message for marker in (
        "getaddrinfo",
        "name or service not known",
        "connection error",
        "connecterror",
        "network is unreachable",
    )):
        return (
            "Cannot reach the Google Gemini API. Check your internet connection, "
            "DNS/proxy settings, then try again."
        )

    if any(marker in lower_message for marker in (
        "api key",
        "api_key",
        "permission_denied",
        "unauthenticated",
    )):
        return "Gemini authentication failed. Check GOOGLE_API_KEY in Backend/.env."

    if "resource_exhausted" in lower_message or "429" in lower_message:
        return "Gemini quota is currently exhausted. Please wait and try again."

    return "Unable to process the content with Gemini. Please try again."


# --------------------------------------------------
# 4. REQUEST MODELS
# --------------------------------------------------

class YouTubeRequest(BaseModel):
    url: str


class TextRequest(BaseModel):
    text: str


class ChatRequest(BaseModel):
    session_id: str
    question: str


# --------------------------------------------------
# 5. EXTRACT YOUTUBE VIDEO ID
# --------------------------------------------------

def extract_video_id(url):

    patterns = [
        r"(?:youtube\.com/watch\?v=)([a-zA-Z0-9_-]{11})",
        r"(?:youtu\.be/)([a-zA-Z0-9_-]{11})",
        r"(?:youtube\.com/embed/)([a-zA-Z0-9_-]{11})",
        r"(?:youtube\.com/shorts/)([a-zA-Z0-9_-]{11})"
    ]

    for pattern in patterns:
        match = re.search(pattern, url)

        if match:
            return match.group(1)

    raise HTTPException(
        status_code=400,
        detail="Invalid YouTube URL."
    )


# --------------------------------------------------
# 6. FETCH YOUTUBE TRANSCRIPT
# --------------------------------------------------


def get_youtube_transcript(url):

    video_id = extract_video_id(url)

    try:
        yt_api = YouTubeTranscriptApi()

        # Try fetching English and Hindi transcripts
        transcript_list = yt_api.fetch(
            video_id,
            languages=["en", "hi"]
        )

        transcript = " ".join(
            chunk.text for chunk in transcript_list
        )

        if not transcript.strip():
            raise ValueError("Transcript is empty.")

        return transcript

    except Exception as e:
        print("YOUTUBE TRANSCRIPT ERROR:", repr(e))

        raise HTTPException(
            status_code=400,
            detail=(
                "Unable to fetch transcript. YouTube may be "
                "blocking requests from your IP, or captions "
                "may not be available. Please try another video."
            )
        )


# --------------------------------------------------
# 7. SPLIT DOCUMENTS INTO CHUNKS
# --------------------------------------------------

def split_documents(documents):

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200
    )

    chunks = splitter.split_documents(documents)

    if not chunks:
        raise HTTPException(
            status_code=400,
            detail="No readable text found in the document."
        )

    return chunks


# --------------------------------------------------
# 8. CREATE FAISS VECTOR STORE
# --------------------------------------------------

def create_vector_store(documents):

    chunks = split_documents(documents)

    vector_store = FAISS.from_documents(
        chunks,
        embeddings
    )

    return vector_store, len(chunks)


# --------------------------------------------------
# 9. CREATE RAG CHAIN
# --------------------------------------------------

def create_rag_chain(vector_store):

    retriever = vector_store.as_retriever(
        search_type="similarity",
        search_kwargs={"k": 4}
    )

    prompt = PromptTemplate(
        template="""
You are a helpful AI assistant.

Answer ONLY using the provided context.

Instructions:
1. Give clear and accurate answers.
2. Explain concepts in simple language.
3. Do not make up information.
4. If the answer is not present in the context,
   say: "I don't know based on the provided content."

Context:
{context}

Question:
{question}

Answer:
""",
        input_variables=["context", "question"]
    )

    # Convert retrieved documents into text
    def format_docs(retrieved_docs):

        return "\n\n".join(
            doc.page_content for doc in retrieved_docs
        )

    # Retrieve context and pass the original question
    parallel_chain = RunnableParallel({
        "context": retriever | RunnableLambda(format_docs),
        "question": RunnablePassthrough()
    })

    # Complete RAG pipeline
    parser = StrOutputParser()

    main_chain = (
        parallel_chain
        | prompt
        | llm
        | parser
    )

    return main_chain


# --------------------------------------------------
# 10. COMMON FUNCTION TO SAVE A SESSION
# --------------------------------------------------

def save_session(documents, source_name):

    vector_store, chunk_count = create_vector_store(documents)

    session_id = str(uuid.uuid4())

    chain = create_rag_chain(vector_store)

    sessions[session_id] = {
        "vector_store": vector_store,
        "chain": chain,
        "source": source_name
    }

    return {
        "message": "Content processed successfully!",
        "session_id": session_id,
        "source": source_name,
        "total_chunks": chunk_count
    }


# --------------------------------------------------
# 11. YOUTUBE LOAD API
# --------------------------------------------------

@app.post("/youtube/load")
def load_youtube(request: YouTubeRequest):

    transcript = get_youtube_transcript(request.url)

    from langchain_core.documents import Document

    documents = [
        Document(
            page_content=transcript,
            metadata={"source": request.url}
        )
    ]

    try:
        result = save_session(
            documents,
            "YouTube Video"
        )
    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=processing_error_message(error)
        ) from error

    return result


# --------------------------------------------------
# 12. PDF UPLOAD API
# --------------------------------------------------

@app.post("/document/upload")
async def upload_pdf(file: UploadFile = File(...)):

    if not file.filename or Path(file.filename).suffix.lower() != ".pdf":
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid PDF file."
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded PDF is empty."
        )

    if len(content) > 15 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="PDF size must be below 15 MB."
        )

    temp_path = None

    try:
        # PyPDFLoader requires a file path
        with tempfile.NamedTemporaryFile(
            suffix=".pdf",
            delete=False
        ) as temp_file:

            temp_file.write(content)
            temp_path = temp_file.name

        loader = PyPDFLoader(temp_path)

        documents = loader.load()

        if not documents:
            raise HTTPException(
                status_code=400,
                detail="No readable pages found in PDF."
            )

        result = save_session(
            documents,
            file.filename
        )

        return result

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=503,
            detail=processing_error_message(e)
        ) from e

    finally:
        # Remove temporary PDF after extraction
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)


# --------------------------------------------------
# 13. CUSTOM TEXT LOAD API
# --------------------------------------------------

@app.post("/text/load")
def load_text(request: TextRequest):

    if not request.text.strip():
        raise HTTPException(
            status_code=400,
            detail="Please enter some text."
        )

    if len(request.text) > 500_000:
        raise HTTPException(
            status_code=413,
            detail="Text is too large. Maximum 500,000 characters."
        )

    from langchain_core.documents import Document

    documents = [
        Document(
            page_content=request.text,
            metadata={"source": "Custom Text"}
        )
    ]

    try:
        result = save_session(
            documents,
            "Custom Text"
        )
    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=processing_error_message(error)
        ) from error

    return result


# --------------------------------------------------
# 14. CHAT API
# --------------------------------------------------

@app.post("/chat")
def chat(request: ChatRequest):

    session_id = request.session_id
    question = request.question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty."
        )

    # Check whether session exists
    if session_id not in sessions:
        raise HTTPException(
            status_code=404,
            detail="Session not found. Please upload content again."
        )

    try:
        chain = sessions[session_id]["chain"]

        # Invoke RAG chain
        response = chain.invoke(question)

        return {
            "question": question,
            "answer": response,
            "source": sessions[session_id]["source"]
        }

    except Exception as e:
        raise HTTPException(
            status_code=503,
            detail=processing_error_message(e)
        ) from e


# --------------------------------------------------
# 15. HOME API
# --------------------------------------------------

@app.get("/")
def home():

    return {
        "message": "Welcome to Cognify API!",
        "features": [
            "YouTube Chatbot",
            "PDF Chatbot",
            "Text Chatbot"
        ],
        "status": "Running"
    }
