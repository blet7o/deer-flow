import { z } from 'zod';

export const TracingConfigSchema = z.object({
    enabled: z.boolean(),
    api_key: z.string().nullable(),
    project: z.string(),
    endpoint: z.string(),
});

export type TracingConfigType = z.infer<typeof TracingConfigSchema>;

export class TracingConfig {
    public enabled: boolean;
    public api_key: string | null;
    public project: string;
    public endpoint: string;

    constructor(data: TracingConfigType) {
        this.enabled = data.enabled;
        this.api_key = data.api_key;
        this.project = data.project;
        this.endpoint = data.endpoint;
    }

    /**
     * Check if tracing is fully configured (enabled and has API key).
     */
    get isConfigured(): boolean {
        return this.enabled && !!this.api_key;
    }
}

let _tracingConfig: TracingConfig | null = null;

/**
 * Get the current tracing configuration from environment variables.
 * Returns:
 *     TracingConfig with current settings.
 */
export function getTracingConfig(): TracingConfig {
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
export function isTracingEnabled(): boolean {
    return getTracingConfig().isConfigured;
}
