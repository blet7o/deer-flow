"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SummarizationConfigSchema = exports.ContextSizeSchema = exports.ContextSizeTypeSchema = void 0;
exports.getSummarizationConfig = getSummarizationConfig;
exports.setSummarizationConfig = setSummarizationConfig;
exports.loadSummarizationConfigFromDict = loadSummarizationConfigFromDict;
const zod_1 = require("zod");
exports.ContextSizeTypeSchema = zod_1.z.enum(['fraction', 'tokens', 'messages']);
exports.ContextSizeSchema = zod_1.z.object({
    type: exports.ContextSizeTypeSchema.describe("Type of context size specification"),
    value: zod_1.z.number().describe("Value for the context size specification"),
});
exports.SummarizationConfigSchema = zod_1.z.object({
    enabled: zod_1.z.boolean().default(false).describe("Whether to enable automatic conversation summarization"),
    model_name: zod_1.z.string().nullable().optional().describe("Model name to use for summarization (None = use a lightweight model)"),
    trigger: zod_1.z.union([exports.ContextSizeSchema, zod_1.z.array(exports.ContextSizeSchema)]).nullable().optional().describe("One or more thresholds that trigger summarization. When any threshold is met, summarization runs. " +
        "Examples: {'type': 'messages', 'value': 50} triggers at 50 messages, " +
        "{'type': 'tokens', 'value': 4000} triggers at 4000 tokens, " +
        "{'type': 'fraction', 'value': 0.8} triggers at 80% of model's max input tokens"),
    keep: exports.ContextSizeSchema.default({ type: 'messages', value: 20 }).describe("Context retention policy after summarization. Specifies how much history to preserve. " +
        "Examples: {'type': 'messages', 'value': 20} keeps 20 messages, " +
        "{'type': 'tokens', 'value': 3000} keeps 3000 tokens, " +
        "{'type': 'fraction', 'value': 0.3} keeps 30% of model's max input tokens"),
    trim_tokens_to_summarize: zod_1.z.number().int().nullable().optional().default(4000).describe("Maximum tokens to keep when preparing messages for summarization. Pass null to skip trimming."),
    summary_prompt: zod_1.z.string().nullable().optional().describe("Custom prompt template for generating summaries. If not provided, uses the default LangChain prompt."),
});
// Global configuration instance
let _summarizationConfig = exports.SummarizationConfigSchema.parse({});
/**
 * Get the current summarization configuration.
 */
function getSummarizationConfig() {
    return _summarizationConfig;
}
/**
 * Set the summarization configuration.
 */
function setSummarizationConfig(config) {
    _summarizationConfig = config;
}
/**
 * Load summarization configuration from a dictionary.
 */
function loadSummarizationConfigFromDict(configDict) {
    _summarizationConfig = exports.SummarizationConfigSchema.parse(configDict);
}
