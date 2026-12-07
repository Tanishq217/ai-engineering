import "dotenv/config";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

export const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

let llmInstance = null;

export function getChatModel() {
  if (!process.env.GEMINI_API_KEY?.trim()) {
    throw new Error("GEMINI_API_KEY is missing in environment configuration");
  }

  if (!llmInstance) {
    llmInstance = new ChatGoogleGenerativeAI({
      model: modelName,
      apiKey: process.env.GEMINI_API_KEY,
      temperature: 0.3,
      maxRetries: 2,
      maxOutputTokens: 2048,
    });
  }

  return llmInstance;
}
