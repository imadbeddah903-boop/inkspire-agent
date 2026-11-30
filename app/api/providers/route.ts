import { NextResponse } from "next/server";

const providers = [
  { id: "deepseek", name: "DeepSeek", env: "DEEPSEEK_API_KEY" },
  { id: "openai", name: "OpenAI", env: "OPENAI_API_KEY" },
  { id: "anthropic", name: "Claude", env: "ANTHROPIC_API_KEY" },
  { id: "google", name: "Gemini", env: "GOOGLE_GENERATIVE_AI_API_KEY" },
];

export async function GET() {
  return NextResponse.json({
    providers: providers.map(({ id, name, env }) => ({
      id,
      name,
      configured: Boolean(process.env[env]),
    })),
  });
}
