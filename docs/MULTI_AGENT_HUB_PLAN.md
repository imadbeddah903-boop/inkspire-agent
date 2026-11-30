# InkSpire Multi-Agent Hub

## Product goal

Turn InkSpire Agent into a single workspace where a user can submit one task and orchestrate multiple AI providers. Each provider must be connected through its official API or an explicitly supported OAuth integration. A Google sign-in alone does not grant access to OpenAI, Anthropic, Google AI, or other model APIs.

## MVP scope

1. One unified conversation UI.
2. Provider registry with explicit connection status.
3. Sequential orchestration: coordinator -> specialist agents -> coordinator synthesis.
4. Per-provider timeout, error isolation, and usage/cost visibility.
5. Conversation history stored per authenticated user.
6. Human confirmation before external side effects (GitHub writes, publishing, purchases, or messages).

## Initial provider order

- DeepSeek: reuse the existing integration.
- Gemini: add through Google's official Generative Language API.
- Claude: add through Anthropic's official Messages API.
- OpenAI: add through the OpenAI API (separate from a ChatGPT subscription).
- Higgsfield and Google Flow: treat as media-generation integrations only when an official API or approved integration is available; do not pretend a website login is an API.

## Cost and account constraints

The web app shell and orchestration code can be developed before paid integrations are enabled. Actual model calls may incur provider charges and require separate API credentials. No API key should be committed to GitHub or exposed to the browser. Keep provider keys in server-side environment variables, with clear per-provider enable/disable controls.

## Architecture

- Frontend: Next.js App Router chat workspace.
- API: authenticated server route validates input and selects enabled providers.
- Orchestrator: runs agents in a controlled sequence, passes only task context needed by each agent, and synthesizes results.
- Provider adapters: one adapter per official API, each with normalized request/response types.
- Persistence: Supabase for users and conversations.
- Safety: rate limits, request-size limits, timeouts, output labeling, and approval gates for tools that change external systems.

## Phased delivery

### Phase 0 — audit and baseline
Inspect existing routes, auth, environment variables, persistence, and deployment. Preserve existing GitHub approval gates.

### Phase 1 — no-cost shell
Build the unified interface, provider settings/status, orchestration preview, and mock/demo mode. Demo mode must be clearly labeled and must not claim to call real models.

### Phase 2 — first live provider
Keep the existing DeepSeek integration and route it through the provider adapter. Add visible errors and usage limits.

### Phase 3 — additional providers
Add Gemini, Claude, and OpenAI one at a time after their credentials and billing/eligibility requirements are handled.

### Phase 4 — media providers
Integrate image/video generation only through documented official APIs or approved integrations, with explicit cost estimates and user confirmation before generation.

## Non-goals

- Do not scrape consumer chat websites or automate personal browser sessions to bypass API access.
- Do not claim that Gmail sign-in connects other AI subscriptions.
- Do not promise zero-cost live generation or guaranteed income.
