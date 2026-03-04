"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubagentsAppConfig = exports.SubagentsAppConfigSchema = exports.SubagentOverrideConfigSchema = void 0;
exports.getSubagentsAppConfig = getSubagentsAppConfig;
exports.loadSubagentsConfigFromDict = loadSubagentsConfigFromDict;
const zod_1 = require("zod");
exports.SubagentOverrideConfigSchema = zod_1.z.object({
    timeout_seconds: zod_1.z.number().int().min(1).nullable().optional().describe("Timeout in seconds for this subagent (None = use global default)"),
});
exports.SubagentsAppConfigSchema = zod_1.z.object({
    timeout_seconds: zod_1.z.number().int().min(1).default(900).describe("Default timeout in seconds for all subagents (default: 900 = 15 minutes)"),
    agents: zod_1.z.record(zod_1.z.string(), exports.SubagentOverrideConfigSchema).default({}).describe("Per-agent configuration overrides keyed by agent name"),
});
class SubagentsAppConfig {
    timeout_seconds;
    agents;
    constructor(data) {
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
    getTimeoutFor(agentName) {
        const override = this.agents[agentName];
        if (override && override.timeout_seconds !== null && override.timeout_seconds !== undefined) {
            return override.timeout_seconds;
        }
        return this.timeout_seconds;
    }
}
exports.SubagentsAppConfig = SubagentsAppConfig;
// Global configuration instance
let _subagentsConfig = new SubagentsAppConfig(exports.SubagentsAppConfigSchema.parse({}));
/**
 * Get the current subagents configuration.
 */
function getSubagentsAppConfig() {
    return _subagentsConfig;
}
/**
 * Load subagents configuration from a dictionary.
 */
function loadSubagentsConfigFromDict(configDict) {
    const parsedData = exports.SubagentsAppConfigSchema.parse(configDict);
    _subagentsConfig = new SubagentsAppConfig(parsedData);
    const overridesSummary = {};
    for (const [name, override] of Object.entries(_subagentsConfig.agents)) {
        if (override.timeout_seconds !== null && override.timeout_seconds !== undefined) {
            overridesSummary[name] = `${override.timeout_seconds}s`;
        }
    }
    if (Object.keys(overridesSummary).length > 0) {
        console.log(`Subagents config loaded: default timeout=${_subagentsConfig.timeout_seconds}s, per-agent overrides=${JSON.stringify(overridesSummary)}`);
    }
    else {
        console.log(`Subagents config loaded: default timeout=${_subagentsConfig.timeout_seconds}s, no per-agent overrides`);
    }
}
