# Smart Expense Assistant

Express API using LangChain and deterministic custom tools to analyze monthly expenses, track category totals, check remaining budget, and provide grounded budgeting advice.

## Setup

```bash
npm install
cp .env.example .env
```

Environment variables in `.env`:

- `GEMINI_API_KEY` - Google Gemini API key
- `GEMINI_MODEL` - Model ID (defaults to `gemini-3.5-flash-lite`)
- `PORT` - Server port (defaults to `8005`)

Run:

```bash
npm start
```

Run calculation and tool tests:

```bash
npm test
```

## Endpoint

`POST /expenses/chat`

Body fields:
- `prompt` (non-empty string)
- `authorizeExpenseWrite` (optional boolean, default `false`; must be `true` to permit adding an expense to in-memory data)

Returns `200` with `{ "response": "..." }`, `400` on invalid input, and `502` on upstream failures.

## Sample Requests

Total spending and remaining budget:

```bash
curl -s -X POST http://localhost:8005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Where am I spending the most money and how much budget is left?"}'
```

Category query:

```bash
curl -s -X POST http://localhost:8005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How much did I spend on food?"}'
```

Proposed purchase check:

```bash
curl -s -X POST http://localhost:8005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Can I spend another INR 8,000 this month?"}'
```

Unknown category:

```bash
curl -s -X POST http://localhost:8005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How much did I spend on rent?"}'
```

Budgeting advice:

```bash
curl -s -X POST http://localhost:8005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How can I reduce my monthly expenses?"}'
```

Add expense with explicit authorization (resets on restart):

```bash
curl -s -X POST http://localhost:8005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Add a food expense of INR 300.","authorizeExpenseWrite":true}'
```
