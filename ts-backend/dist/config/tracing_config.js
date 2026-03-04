"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TracingConfig = exports.TracingConfigSchema = void 0;
exports.getTracingConfig = getTracingConfig;
exports.isTracingEnabled = isTracingEnabled;
const zod_1 = require("zod");
exports.TracingConfigSchema = zod_1.z.object({
    enabled: zod_1.z.boolean(),
    api_key: zod_1.z.string().nullable(),
    project: zod_1.z.string(),
    endpoint: zod_1.z.string(),
});
class TracingConfig {
    enabled;
    api_key;
    project;
    endpoint;
    constructor(data) {
        this.enabled = data.enabled;
        this.api_key = data.api_key;
        this.project = data.project;
        this.endpoint = data.endpoint;
    }
    /**
     * Check if tracing is fully configured (enabled and has API key).
     */
    get isConfigured() {
        return this.enabled && !!this.api_key;
    }
}
exports.TracingConfig = TracingConfig;
let _tracingConfig = null;
/**
 * Get the current tracing configuration from environment variables.
 * Returns:
 *     TracingConfig with current settings.
 */
function getTracingConfig() {
    if (_tracingConfig !== null) {
        return _tracingConfig;
    }
    const enabledStr = process.env.LANGSMITH_TRACING || "";
    _tracingConfig = new TracingConfig({
        enabled: enabledStr.toLowerCase() === "true",
        api_key: process.env.LANGSMITH_API_KEY || null,
        project: process.env.LANGSMITH_PROJECT || "deer-flow",
        endpoint: process.env.LANGSMITH_ENDPOINT || "https://api.smith.langchain.com",
    });
    return _tracingConfig;
}
/**
 * Check if LangSmith tracing is enabled and configured.
 * Returns:
 *     True if tracing is enabled and has an API key.
 */
function isTracingEnabled() {
    return getTracingConfig().isConfigured;
}
