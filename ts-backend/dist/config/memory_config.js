"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemoryConfigSchema = void 0;
exports.getMemoryConfig = getMemoryConfig;
exports.setMemoryConfig = setMemoryConfig;
exports.loadMemoryConfigFromDict = loadMemoryConfigFromDict;
const zod_1 = require("zod");
exports.MemoryConfigSchema = zod_1.z.object({
    enabled: zod_1.z.boolean().default(true).describe("Whether to enable memory mechanism"),
    storage_path: zod_1.z.string().default("").describe("Path to store memory data. " +
        "If empty, defaults to `{base_dir}/memory.json` (see Paths.memory_file). " +
        "Absolute paths are used as-is. " +
        "Relative paths are resolved against `Paths.base_dir` " +
        "(not the backend working directory). " +
        "Note: if you previously set this to `.deer-flow/memory.json`, " +
        "the file will now be resolved as `{base_dir}/.deer-flow/memory.json`; " +
        "migrate existing data or use an absolute path to preserve the old location."),
    debounce_seconds: zod_1.z.number().int().min(1).max(300).default(30).describe("Seconds to wait before processing queued updates (debounce)"),
    model_name: zod_1.z.string().nullable().optional().describe("Model name to use for memory updates (None = use default model)"),
    max_facts: zod_1.z.number().int().min(10).max(500).default(100).describe("Maximum number of facts to store"),
    fact_confidence_threshold: zod_1.z.number().min(0.0).max(1.0).default(0.7).describe("Minimum confidence threshold for storing facts"),
    injection_enabled: zod_1.z.boolean().default(true).describe("Whether to inject memory into system prompt"),
    max_injection_tokens: zod_1.z.number().int().min(100).max(8000).default(2000).describe("Maximum tokens to use for memory injection"),
});
// Global configuration instance
let _memoryConfig = exports.MemoryConfigSchema.parse({});
/**
 * Get the current memory configuration.
 */
function getMemoryConfig() {
    return _memoryConfig;
}
/**
 * Set the memory configuration.
 */
function setMemoryConfig(config) {
    _memoryConfig = config;
}
/**
 * Load memory configuration from a dictionary.
 */
function loadMemoryConfigFromDict(configDict) {
    _memoryConfig = exports.MemoryConfigSchema.parse(configDict);
}
