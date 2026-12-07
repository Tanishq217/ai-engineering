# University Helpdesk Agent

Express API backed by a LangChain tool-calling agent that retrieves university policy data from a custom `get_university_information` tool.

## Setup

```bash
npm install
cp .env.example .env
```

Environment variables in `.env`:

- `GEMINI_API_KEY` - Google Gemini API key
- `GEMINI_MODEL` - Model ID (defaults to `gemini-3.5-flash-lite`)
- `PORT` - Server port (defaults to `8004`)

Run:

```bash
npm start
```

Run lookup and validation tests:

```bash
npm test
```

## Endpoint

`POST /helpdesk/chat`

Body:
- `prompt` (non-empty string)

Returns `200` with `{ "response": "..." }`, `400` on invalid input, and `502` on upstream failures. Tool calls are logged on the server console.

## Sample Requests

Attendance check:

```bash
curl -s -X POST http://localhost:8004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What happens if my attendance is 70%?"}'
```

Library hours paraphrase:

```bash
curl -s -X POST http://localhost:8004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Can I enter the library at 9 PM?"}'
```

Multi-topic question:

```bash
curl -s -X POST http://localhost:8004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"When are exams starting and when must I pay fees?"}'
```

Scholarship eligibility edge case:

```bash
curl -s -X POST http://localhost:8004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Am I guaranteed a scholarship with 9.2 CGPA?"}'
```

Missing policy check:

```bash
curl -s -X POST http://localhost:8004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What is the hostel Wi-Fi password?"}'
```

Blank prompt check (returns HTTP 400):

```bash
curl -i -s -X POST http://localhost:8004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":""}'
```
