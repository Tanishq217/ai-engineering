# ai-engineering

Node.js backend projects built with Express, the Gemini SDK, LangChain, Tavily, and Zod.

## Structure

- `week-1/` - Standalone LLM and tool-calling backend services

## Week 1 Projects

| Project | Folder | Port | Endpoint |
| --- | --- | --- | --- |
| Customer Support Reply Service | `week-1/01-customer-support` | `8001` | `POST /support/reply` |
| Technical Interview Evaluator | `week-1/02-interview-evaluator` | `8002` | `POST /interview/evaluate` |
| Career Research Assistant | `week-1/03-career-research` | `8003` | `POST /career/analyze` |
| University Helpdesk Agent | `week-1/04-university-helpdesk` | `8004` | `POST /helpdesk/chat` |
| Smart Expense Assistant | `week-1/05-expense-assistant` | `8005` | `POST /expenses/chat` |
| Shopping Advisor & Market Comparison Agent | `week-1/06-shopping-advisor` | `8006` | `POST /shopping/chat` |

## General Setup

Each project is self-contained inside its own directory:

```bash
cd week-1/01-customer-support
npm install
cp .env.example .env
# add your API keys in .env
npm start
```
