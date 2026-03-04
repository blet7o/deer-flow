import { z } from 'zod';

export const ContextSizeTypeSchema = z.enum(['fraction', 'tokens', 'messages']);
export type ContextSizeType = z.infer<typeof ContextSizeTypeSchema>;

export const ContextSizeSchema = z.object({
    type: ContextSizeTypeSchema.describe("Type of context size specification"),
    value: z.number().describe("Value for the context size specification"),
});

export type ContextSize = z.infer<typeof ContextSizeSchema>;

export const SummarizationConfigSchema = z.object({
    enabled: z.boolean().default(false).describe("Whether to enable automatic conversation summarization"),
    model_name: z.string().nullable().optional().describe("Model name to use for summarization (None = use a lightweight model)"),
    trigger: z.union([ContextSizeSchema, z.array(ContextSizeSchema)]).nullable().optional().describe(
        "One or more thresholds that trigger summarization. When any threshold is met, summarization runs. " +
        "Examples: {'type': 'messages', 'value': 50} triggers at 50 messages, " +
        "{'type': 'tokens', 'value': 4000} triggers at 4000 tokens, " +
        "{'type': 'fraction', 'value': 0.8} triggers at 80% of model's max input tokens"
    ),
    keep: ContextSizeSchema.default({ type: 'messages', value: 20 }).describe(
        "Context retention policy after summarization. Specifies how much history to preserve. " +
        "Examples: {'type': 'messages', 'value': 20} keeps 20 messages, " +
        "{'type': 'tokens', 'value': 3000} keeps 3000 tokens, " +
        "{'type': 'fraction', 'value': 0.3} keeps 30% of model's max input tokens"
    ),
    trim_tokens_to_summarize: z.number().int().nullable().optional().default(4000).describe("Maximum tokens to keep when preparing messages for summarization. Pass null to skip trimming."),
    summary_prompt: z.string().nullable().optional().describe("Custom prompt template for generating summaries. If not provided, uses the default LangChain prompt."),
});

export type SummarizationConfig = z.infer<typeof SummarizationConfigSchema>;

// Global configuration instance
let _summarizationConfig: SummarizationConfig = SummarizationConfigSchema.parse({});

/**
 * Get the current summarization configuration.
 */
export function getSummarizationConfig(): SummarizationConfig {
    return _summarizationConfig;
}

/**
 * Set the summarization configuration.
 */
export function setSummarizationConfig(config: SummarizationConfig): void {
    _summarizationConfig = config;
}

/**
 * Load summarization configuration from a dictionary.
 */
export function loadSummarizationConfigFromDict(configDict: any): void {
    _summarizationConfig = SummarizationConfigSchema.parse(configDict);
}
