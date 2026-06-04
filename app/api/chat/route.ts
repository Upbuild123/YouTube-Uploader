import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'
import { getAgentSystemPrompt } from '@/lib/agents'
import { ProgramKey } from '@/lib/programs'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function POST(req: NextRequest) {
  const { program, messages } = await req.json() as {
    program: ProgramKey
    messages: Array<{ role: 'user' | 'assistant'; content: string }>
  }

  const systemPrompt = getAgentSystemPrompt(program)

  const stream = await (anthropic.beta.messages as any).stream({
    model: 'claude-sonnet-4-6',
    max_tokens: 8096,
    system: systemPrompt,
    messages,
    mcp_servers: [
      {
        type: 'url',
        url: process.env.ZAPIER_MCP_URL!,
        name: 'Zapier-MCP',
        authorization_token: process.env.ZAPIER_MCP_TOKEN,
      },
    ],
    betas: ['mcp-client-2025-04-04'],
  })

  const encoder = new TextEncoder()

  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (
            event.type === 'content_block_delta' &&
            event.delta.type === 'text_delta'
          ) {
            controller.enqueue(encoder.encode(event.delta.text))
          }
        }
      } finally {
        controller.close()
      }
    },
  })

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Transfer-Encoding': 'chunked',
    },
  })
}
