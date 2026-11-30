# InkSpire — Multi-Agent AI Hub

InkSpire is being evolved into a unified workspace for orchestrating multiple AI providers through their official integrations.

## Current baseline

- Next.js App Router application
- Existing DeepSeek chat integration
- Supabase, Redis rate-limit, and GitHub integration scaffolding
- Approval-gated approach for GitHub changes

## Product direction

A user will be able to submit one task in a shared workspace, select connected AI agents, let them work in sequence, and receive a synthesized result. Provider availability will be shown clearly; a Gmail login does not automatically connect ChatGPT, Claude, Gemini, or other provider APIs.

## Important

Live model calls require each provider's supported API access and may incur usage charges. API keys belong only in server-side environment variables and must never be committed to this repository. A ChatGPT subscription is separate from OpenAI API access.

See [the Multi-Agent Hub architecture and phased plan](docs/MULTI_AGENT_HUB_PLAN.md).

## Development

```bash
npm install
npm run dev
```

Configure the required server-side environment variables using `.env.example` before running the application.
