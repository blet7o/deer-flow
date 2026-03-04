import { z } from 'zod';

export const ModelConfigSchema = z.object({
    name: z.string().describe("Unique name for the model"),
    display_name: z.string().nullable().optional().describe("Display name for the model"),
    description: z.string().nullable().optional().describe("Description for the model"),
    use: z.string().describe("Class path of the model provider (e.g. langchain_openai.ChatOpenAI)"),
    model: z.string().describe("Model name"),
    supports_thinking: z.boolean().default(false).describe("Whether the model supports thinking"),
    supports_reasoning_effort: z.boolean().default(false).describe("Whether the model supports reasoning effort"),
    when_thinking_enabled: z.record(z.string(), z.any()).nullable().optional().describe("Extra settings to be passed to the model when thinking is enabled"),
    supports_vision: z.boolean().default(false).describe("Whether the model supports vision/image inputs"),
}).passthrough(); // allows extra fields, mimicking pydantic's extra="allow"

export type ModelConfig = z.infer<typeof ModelConfigSchema>;
