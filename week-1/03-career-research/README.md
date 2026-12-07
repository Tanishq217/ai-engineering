# Career Research Assistant

Express backend that runs a LangChain agent with Tavily web search to inspect current job requirements, identify skill gaps, and build a learning roadmap.

## Setup

```bash
npm install
cp .env.example .env
```

Environment variables in `.env`:

- `GEMINI_API_KEY` - Google Gemini API key
- `TAVILY_API_KEY` - Tavily search API key
- `GEMINI_MODEL` - Model ID (defaults to `gemini-3.5-flash-lite`)
- `PORT` - Server port (defaults to `8003`)

Run:

```bash
npm start
```

Run offline tests:

```bash
npm test
```

## Endpoint

`POST /career/analyze`

Required fields:
- `targetRole` (non-empty string)
- `currentSkills` (array of non-empty strings; empty array `[]` is allowed)
- `experienceLevel` (non-empty string)
- `location` (non-empty string)

Optional field:
- `weeksAvailable` (integer from `1` to `52`; defaults to `4`)

Returns `200` with `{ "response": "..." }`, `400` on validation errors, and `502` on upstream failures.

## Sample Requests

Backend developer (India):

```bash
curl -s -X POST http://localhost:8003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'
```

Frontend developer (React):

```bash
curl -s -X POST http://localhost:8003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"Bengaluru"}'
```

AI engineer with no prior AI skills (6-week timeline):

```bash
curl -s -X POST http://localhost:8003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Beginner","location":"Remote","weeksAvailable":6}'
```

Different location comparison:

```bash
curl -s -X POST http://localhost:8003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Full Stack Engineer","currentSkills":["TypeScript","React","PostgreSQL"],"experienceLevel":"Junior","location":"Germany"}'
```

Validation check (returns HTTP 400):

```bash
curl -i -s -X POST http://localhost:8003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"","currentSkills":["Node.js"],"experienceLevel":"Fresher","location":"India"}'
```
