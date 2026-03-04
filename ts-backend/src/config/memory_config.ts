import { z } from 'zod';

export const MemoryConfigSchema = z.object({
    enabled: z.boolean().default(true).describe("Whether to enable memory mechanism"),
    storage_path: z.string().default("").describe(
        "Path to store memory data. " +
        "If empty, defaults to `{base_dir}/memory.json` (see Paths.memory_file). " +
        "Absolute paths are used as-is. " +
        "Relative paths are resolved against `Paths.base_dir` " +
        "(not the backend working directory). " +
        "Note: if you previously set this to `.deer-flow/memory.json`, " +
        "the file will now be resolved as `{base_dir}/.deer-flow/memory.json`; " +
        "migrate existing data or use an absolute path to preserve the old location."
    ),
    debounce_seconds: z.number().int().min(1).max(300).default(30).describe("Seconds to wait before processing queued updates (debounce)"),
    model_name: z.string().nullable().optional().describe("Model name to use for memory updates (None = use default model)"),
    max_facts: z.number().int().min(10).max(500).default(100).describe("Maximum number of facts to store"),
    fact_confidence_threshold: z.number().min(0.0).max(1.0).default(0.7).describe("Minimum confidence threshold for storing facts"),
    injection_enabled: z.boolean().default(true).describe("Whether to inject memory into system prompt"),
    max_injection_tokens: z.number().int().min(100).max(8000).default(2000).describe("Maximum tokens to use for memory injection"),
});

export type MemoryConfig = z.infer<typeof MemoryConfigSchema>;

// Global configuration instance
let _memoryConfig: MemoryConfig = MemoryConfigSchema.parse({});

/**
 * Get the current memory configuration.
 */
export function getMemoryConfig(): MemoryConfig {
    return _memoryConfig;
}

/**
 * Set the memory configuration.
 */
export function setMemoryConfig(config: MemoryConfig): void {
    _memoryConfig = config;
}

/**
 * Load memory configuration from a dictionary.
 */
export function loadMemoryConfigFromDict(configDict: any): void {
    _memoryConfig = MemoryConfigSchema.parse(configDict);
}
