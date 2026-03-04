import { z } from 'zod';

export const SubagentOverrideConfigSchema = z.object({
    timeout_seconds: z.number().int().min(1).nullable().optional().describe("Timeout in seconds for this subagent (None = use global default)"),
});

export type SubagentOverrideConfig = z.infer<typeof SubagentOverrideConfigSchema>;

export const SubagentsAppConfigSchema = z.object({
    timeout_seconds: z.number().int().min(1).default(900).describe("Default timeout in seconds for all subagents (default: 900 = 15 minutes)"),
    agents: z.record(z.string(), SubagentOverrideConfigSchema).default({}).describe("Per-agent configuration overrides keyed by agent name"),
});

export type SubagentsAppConfigType = z.infer<typeof SubagentsAppConfigSchema>;

export class SubagentsAppConfig {
    public timeout_seconds: number;
    public agents: Record<string, SubagentOverrideConfig>;

    constructor(data: SubagentsAppConfigType) {
        this.timeout_seconds = data.timeout_seconds;
        this.agents = data.agents;
    }

    /**
     * Get the effective timeout for a specific agent.
     *
     * Args:
     *     agentName: The name of the subagent.
     *
     * Returns:
     *     The timeout in seconds, using per-agent override if set, otherwise global default.
     */
    getTimeoutFor(agentName: string): number {
        const override = this.agents[agentName];
        if (override && override.timeout_seconds !== null && override.timeout_seconds !== undefined) {
            return override.timeout_seconds;
        }
        return this.timeout_seconds;
    }
}

// Global configuration instance
let _subagentsConfig: SubagentsAppConfig = new SubagentsAppConfig(SubagentsAppConfigSchema.parse({}));

/**
 * Get the current subagents configuration.
 */
export function getSubagentsAppConfig(): SubagentsAppConfig {
    return _subagentsConfig;
}

/**
 * Load subagents configuration from a dictionary.
 */
export function loadSubagentsConfigFromDict(configDict: any): void {
    const parsedData = SubagentsAppConfigSchema.parse(configDict);
    _subagentsConfig = new SubagentsAppConfig(parsedData);

    const overridesSummary: Record<string, string> = {};
    for (const [name, override] of Object.entries(_subagentsConfig.agents)) {
        if (override.timeout_seconds !== null && override.timeout_seconds !== undefined) {
            overridesSummary[name] = `${override.timeout_seconds}s`;
        }
    }

    if (Object.keys(overridesSummary).length > 0) {
        console.log(`Subagents config loaded: default timeout=${_subagentsConfig.timeout_seconds}s, per-agent overrides=${JSON.stringify(overridesSummary)}`);
    } else {
        console.log(`Subagents config loaded: default timeout=${_subagentsConfig.timeout_seconds}s, no per-agent overrides`);
    }
}
