import { z } from 'zod';

export const TitleConfigSchema = z.object({
    enabled: z.boolean().default(true).describe("Whether to enable automatic title generation"),
    max_words: z.number().int().min(1).max(20).default(6).describe("Maximum number of words in the generated title"),
    max_chars: z.number().int().min(10).max(200).default(60).describe("Maximum number of characters in the generated title"),
    model_name: z.string().nullable().optional().describe("Model name to use for title generation (None = use default model)"),
    prompt_template: z.string().default("Generate a concise title (max {max_words} words) for this conversation.\nUser: {user_msg}\nAssistant: {assistant_msg}\n\nReturn ONLY the title, no quotes, no explanation.").describe("Prompt template for title generation"),
});

export type TitleConfig = z.infer<typeof TitleConfigSchema>;

// Global configuration instance
let _titleConfig: TitleConfig = TitleConfigSchema.parse({});

/**
 * Get the current title configuration.
 */
export function getTitleConfig(): TitleConfig {
    return _titleConfig;
}

/**
 * Set the title configuration.
 */
export function setTitleConfig(config: TitleConfig): void {
    _titleConfig = config;
}

/**
 * Load title configuration from a dictionary.
 */
export function loadTitleConfigFromDict(configDict: any): void {
    _titleConfig = TitleConfigSchema.parse(configDict);
}
