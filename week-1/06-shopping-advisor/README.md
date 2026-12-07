# Shopping Advisor & Market Comparison Agent

Express API combining internal catalog lookup, filtering, stock checks, and bundle calculation tools with external Tavily web search for online price comparisons.

## Setup

```bash
npm install
cp .env.example .env
```

Environment variables in `.env`:

- `GEMINI_API_KEY` - Google Gemini API key
- `TAVILY_API_KEY` - Tavily search API key
- `GEMINI_MODEL` - Model ID (defaults to `gemini-3.5-flash-lite`)
- `PORT` - Server port (defaults to `8006`)

Run:

```bash
npm start
```

Run catalog and bundle tests:

```bash
npm test
```

## Endpoint

`POST /shopping/chat`

Body:
- `prompt` (non-empty string)

Returns `200` with `{ "response": "..." }`, `400` on invalid input, and `502` on upstream failures.

## Sample Requests

Product price lookup:

```bash
curl -s -X POST http://localhost:8006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What is the price of MacBook Air in your store?"}'
```

Filtered recommendation with stock check:

```bash
curl -s -X POST http://localhost:8006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}'
```

Out-of-stock inquiry:

```bash
curl -s -X POST http://localhost:8006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Is Dell Inspiron currently available?"}'
```

Bundle suggestion within budget:

```bash
curl -s -X POST http://localhost:8006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Suggest a laptop and accessories bundle within INR 60,000."}'
```

External market comparison:

```bash
curl -s -X POST http://localhost:8006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Compare your ASUS Vivobook store price with current online prices in India."}'
```

General question (no tool needed):

```bash
curl -s -X POST http://localhost:8006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What is an operating system?"}'
```
