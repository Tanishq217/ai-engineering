# Week 1

Six standalone Express backends covering direct Gemini SDK inference, LangChain chat models, web search agents, and custom Zod-validated tools.

## Services

1. [01-customer-support](01-customer-support/README.md) (`POST /support/reply`, port `8001`) - Policy-grounded customer support reply generator using `@google/genai`.
2. [02-interview-evaluator](02-interview-evaluator/README.md) (`POST /interview/evaluate`, port `8002`) - Rubric-based technical interview feedback API using `ChatGoogleGenerativeAI`.
3. [03-career-research](03-career-research/README.md) (`POST /career/analyze`, port `8003`) - Job market research and roadmap agent using `createAgent` and `TavilySearch`.
4. [04-university-helpdesk](04-university-helpdesk/README.md) (`POST /helpdesk/chat`, port `8004`) - Helpdesk agent backed by a custom policy lookup tool.
5. [05-expense-assistant](05-expense-assistant/README.md) (`POST /expenses/chat`, port `8005`) - Deterministic expense analytics and budget assistant with multiple custom tools.
6. [06-shopping-advisor](06-shopping-advisor/README.md) (`POST /shopping/chat`, port `8006`) - Store catalog and external price comparison agent combining custom tools and Tavily.

## Environment Variables

Copy `.env.example` to `.env` inside whichever project you want to run and fill in `GEMINI_API_KEY` (and `TAVILY_API_KEY` for projects `03` and `06`).
