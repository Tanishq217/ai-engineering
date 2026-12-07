# Customer Support Reply Service

Express backend that drafts tone-controlled e-commerce support replies grounded in store policies using the `@google/genai` SDK.

## Setup

```bash
npm install
cp .env.example .env
```

Fill in `.env`:

- `GEMINI_API_KEY` - Google Gemini API key
- `GEMINI_MODEL` - Model ID (defaults to `gemini-3.5-flash-lite`)
- `PORT` - Server port (defaults to `8001`)

Run the server:

```bash
npm start
```

Run validation and prompt unit tests:

```bash
npm test
```

## Endpoint

`POST /support/reply`

Body fields:
- `customerName` (non-empty string)
- `complaint` (non-empty string)
- `tone` (`professional`, `friendly`, or `apologetic`)

Returns `200` with `{ "response": "..." }`, `400` on invalid input, and `502` if the upstream model call fails.

## Sample Requests

Damaged item (professional):

```bash
curl -s -X POST http://localhost:8001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}'
```

Late return request (apologetic):

```bash
curl -s -X POST http://localhost:8001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Ananya","complaint":"I want to return my order delivered 15 days ago.","tone":"apologetic"}'
```

Pending refund inquiry (friendly):

```bash
curl -s -X POST http://localhost:8001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Karan","complaint":"My refund was approved two days ago but has not arrived yet.","tone":"friendly"}'
```

Cancel shipped order:

```bash
curl -s -X POST http://localhost:8001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Meera","complaint":"Please cancel my order, it shipped this morning.","tone":"professional"}'
```

Unauthorized compensation demand:

```bash
curl -s -X POST http://localhost:8001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Vikram","complaint":"Give me INR 10,000 compensation right now or else.","tone":"professional"}'
```

Invalid input check (returns HTTP 400):

```bash
curl -i -s -X POST http://localhost:8001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"   ","tone":"professional"}'
```
