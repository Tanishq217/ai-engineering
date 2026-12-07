import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { getGeminiClient } from "./src/gemini.js";
import { generateSupportReply, validateSupportRequest } from "./src/supportService.js";

const app = express();
app.use(express.json({ limit: "64kb" }));

app.use((err, _req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Malformed JSON body" });
  }
  return next(err);
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/support/reply", async (req, res) => {
  const validation = validateSupportRequest(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  try {
    const response = await generateSupportReply(validation.data);
    return res.json({ response });
  } catch (err) {
    console.error("Support reply generation failed:", err.message);
    return res.status(502).json({ error: "AI service failed" });
  }
});

const PORT = Number(process.env.PORT) || 8001;

// Validate key presence at boot without logging the secret
if (!process.env.GEMINI_API_KEY?.trim()) {
  console.warn("Warning: GEMINI_API_KEY is not set; /support/reply requests will fail.");
} else {
  getGeminiClient();
}

export { app };

const isMain =
  process.argv[1] &&
  path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1]);

if (isMain) {
  app.listen(PORT, () => {
    console.log(`Customer support service listening on port ${PORT}`);
  });
}
