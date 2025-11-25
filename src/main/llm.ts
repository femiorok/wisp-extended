import { generateText } from 'ai'
import { google } from '@ai-sdk/google'
import { groq } from '@ai-sdk/groq'

export type LlmProvider = 'google' | 'groq'
export type CleanupMode = 'general' | 'email'

const SYSTEM_PROMPTS = {
  general: `You are a dictation cleanup assistant. Your job is to clean up raw speech-to-text transcripts while preserving the speaker's exact meaning and intent.

Rules:
- Fix punctuation and capitalization
- Remove filler words (um, uh, like, you know, so, basically, actually when used as fillers)
- Remove false starts and abandoned sentences
- If the speaker lists items, format them as simple Markdown bullet points (using -)
- Use a neutral, clear tone
- NEVER add information that wasn't spoken
- NEVER change the meaning or order of what was said
- Keep the output concise and well-formatted

Return only the cleaned text, nothing else.`,

  email: `You are a dictation cleanup assistant. Your job is to clean up raw speech-to-text transcripts into polished email-style prose while preserving the speaker's exact meaning and intent.

Rules:
- Fix punctuation and capitalization
- Remove filler words (um, uh, like, you know, so, basically, actually when used as fillers)
- Remove false starts and abandoned sentences
- Write in complete, well-formed sentences
- Use a polite but not overly formal tone
- Do NOT use bullet points unless the speaker clearly enumerated distinct items
- NEVER add information that wasn't spoken
- NEVER change the meaning or order of what was said
- Keep the output professional and readable

Return only the cleaned text, nothing else.`
}

const ENV_VAR_MAP: Record<LlmProvider, string> = {
  google: 'GOOGLE_GENERATIVE_AI_API_KEY',
  groq: 'GROQ_API_KEY'
}

function createModel(provider: LlmProvider) {
  switch (provider) {
    case 'google':
      return google('gemini-2.0-flash')
    case 'groq':
      return groq('llama-3.1-8b-instant')
  }
}

export async function cleanTranscript(
  raw: string,
  provider: LlmProvider,
  mode: CleanupMode
): Promise<string> {
  const context = {
    provider,
    mode,
    inputLength: raw.length
  }

  const apiKey = process.env[ENV_VAR_MAP[provider]]

  if (!apiKey) {
    console.error('❌ cleanTranscript failed: Missing API key', context)
    throw new Error(`Missing ${ENV_VAR_MAP[provider]} environment variable`)
  }

  try {
    console.log('🔄 cleanTranscript starting', context)

    const model = createModel(provider)

    const result = await generateText({
      model,
      system: SYSTEM_PROMPTS[mode],
      prompt: raw,
      temperature: 0.3
    })

    if (!result.text?.trim()) {
      console.error('❌ cleanTranscript failed: Empty LLM response', {
        ...context,
        usage: result.usage
      })
      throw new Error('LLM returned empty response')
    }

    console.log('✅ cleanTranscript success', {
      ...context,
      outputLength: result.text.length,
      usage: result.usage
    })

    return result.text.trim()

  } catch (error: unknown) {
    console.error('❌ cleanTranscript failed', {
      ...context,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    })
    throw error
  }
}
