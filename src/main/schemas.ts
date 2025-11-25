import * as v from 'valibot'

export const LlmProviderSchema = v.picklist(['google', 'groq'])
export const CleanupModeSchema = v.picklist(['general', 'email'])

export const CleanTranscriptInputSchema = v.object({
  text: v.pipe(v.string(), v.minLength(1, 'Text cannot be empty')),
  provider: LlmProviderSchema,
  mode: CleanupModeSchema
})

export type CleanTranscriptInput = v.InferOutput<typeof CleanTranscriptInputSchema>
