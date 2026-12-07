import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

export const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

let client = null;

export function getGeminiClient() {
  if (!process.env.GEMINI_API_KEY?.trim()) {
    throw new Error("GEMINI_API_KEY is missing in environment configuration");
  }

  if (!client) {
    client = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { timeout: 20000 },
    });
  }

  return client;
}
