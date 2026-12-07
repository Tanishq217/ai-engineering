import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import {
  analyzeCareerProfile,
  getCareerAgent,
  validateCareerRequest,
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

app.post("/career/analyze", async (req, res) => {
  const validation = validateCareerRequest(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  try {
    const response = await analyzeCareerProfile(validation.data);
    return res.json({ response });
  } catch (err) {
    console.error("Career analysis failed:", err.message);
    return res.status(502).json({ error: "AI service failed" });
  }
});

const PORT = Number(process.env.PORT) || 8003;

if (!process.env.GEMINI_API_KEY?.trim() || !process.env.TAVILY_API_KEY?.trim()) {
  console.warn(
    "Warning: GEMINI_API_KEY and TAVILY_API_KEY are both required for /career/analyze.",
  );
} else {
  getCareerAgent();
}

export { app };

const isMain =
  process.argv[1] &&
  path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1]);

if (isMain) {
  app.listen(PORT, () => {
    console.log(`Career research service listening on port ${PORT}`);
  });
}
