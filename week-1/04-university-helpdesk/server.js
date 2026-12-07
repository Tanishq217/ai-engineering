import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import {
  answerHelpdeskQuestion,
  getHelpdeskAgent,
  validateHelpdeskRequest,
} from "./src/agent.js";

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

app.post("/helpdesk/chat", async (req, res) => {
  const validation = validateHelpdeskRequest(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  try {
    const response = await answerHelpdeskQuestion(validation.data.prompt);
    return res.json({ response });
  } catch (err) {
    console.error("Helpdesk request failed:", err.message);
    return res.status(502).json({ error: "AI service failed" });
  }
});

const PORT = Number(process.env.PORT) || 8004;

if (!process.env.GEMINI_API_KEY?.trim()) {
  console.warn("Warning: GEMINI_API_KEY is not set; /helpdesk/chat requests will fail.");
} else {
  getHelpdeskAgent();
}

export { app };

const isMain =
  process.argv[1] &&
  path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1]);

if (isMain) {
  app.listen(PORT, () => {
    console.log(`University helpdesk service listening on port ${PORT}`);
  });
}
