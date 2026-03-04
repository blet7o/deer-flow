"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TitleConfigSchema = void 0;
exports.getTitleConfig = getTitleConfig;
exports.setTitleConfig = setTitleConfig;
exports.loadTitleConfigFromDict = loadTitleConfigFromDict;
const zod_1 = require("zod");
exports.TitleConfigSchema = zod_1.z.object({
    enabled: zod_1.z.boolean().default(true).describe("Whether to enable automatic title generation"),
    max_words: zod_1.z.number().int().min(1).max(20).default(6).describe("Maximum number of words in the generated title"),
    max_chars: zod_1.z.number().int().min(10).max(200).default(60).describe("Maximum number of characters in the generated title"),
    model_name: zod_1.z.string().nullable().optional().describe("Model name to use for title generation (None = use default model)"),
    prompt_template: zod_1.z.string().default("Generate a concise title (max {max_words} words) for this conversation.\nUser: {user_msg}\nAssistant: {assistant_msg}\n\nReturn ONLY the title, no quotes, no explanation.").describe("Prompt template for title generation"),
});
// Global configuration instance
let _titleConfig = exports.TitleConfigSchema.parse({});
/**
 * Get the current title configuration.
 */
function getTitleConfig() {
    return _titleConfig;
}
/**
 * Set the title configuration.
 */
function setTitleConfig(config) {
    _titleConfig = config;
}
/**
 * Load title configuration from a dictionary.
 */
function loadTitleConfigFromDict(configDict) {
    _titleConfig = exports.TitleConfigSchema.parse(configDict);
}
