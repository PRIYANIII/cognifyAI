import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
});

export const loadYouTube = async (url) => {
  const response = await API.post("/youtube/load", { url });
  return response.data;
};

export const uploadPDF = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await API.post("/document/upload", formData);
  return response.data;
};

export const loadText = async (text) => {
  const response = await API.post("/text/load", { text });
  return response.data;
};

export const sendMessage = async (session_id, question) => {
  const response = await API.post("/chat", {
    session_id,
    question,
  });

  return response.data;
};