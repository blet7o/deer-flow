import * as fs from 'fs';
import * as path from 'path';
import { z } from 'zod';
import * as dotenv from 'dotenv';

dotenv.config();

export const McpOAuthConfigSchema = z.object({
    enabled: z.boolean().default(true).describe("Whether OAuth token injection is enabled"),
    token_url: z.string().describe("OAuth token endpoint URL"),
    grant_type: z.enum(["client_credentials", "refresh_token"]).default("client_credentials").describe("OAuth grant type"),
    client_id: z.string().nullable().optional().describe("OAuth client ID"),
    client_secret: z.string().nullable().optional().describe("OAuth client secret"),
    refresh_token: z.string().nullable().optional().describe("OAuth refresh token (for refresh_token grant)"),
    scope: z.string().nullable().optional().describe("OAuth scope"),
    audience: z.string().nullable().optional().describe("OAuth audience (provider-specific)"),
    token_field: z.string().default("access_token").describe("Field name containing access token in token response"),
    token_type_field: z.string().default("token_type").describe("Field name containing token type in token response"),
    expires_in_field: z.string().default("expires_in").describe("Field name containing expiry (seconds) in token response"),
    default_token_type: z.string().default("Bearer").describe("Default token type when missing in token response"),
    refresh_skew_seconds: z.number().int().default(60).describe("Refresh token this many seconds before expiry"),
    extra_token_params: z.record(z.string(), z.string()).default({}).describe("Additional form params sent to token endpoint"),
}).passthrough();

export type McpOAuthConfig = z.infer<typeof McpOAuthConfigSchema>;

export const McpServerConfigSchema = z.object({
    enabled: z.boolean().default(true).describe("Whether this MCP server is enabled"),
    type: z.string().default("stdio").describe("Transport type: 'stdio', 'sse', or 'http'"),
    command: z.string().nullable().optional().describe("Command to execute to start the MCP server (for stdio type)"),
    args: z.array(z.string()).default([]).describe("Arguments to pass to the command (for stdio type)"),
    env: z.record(z.string(), z.string()).default({}).describe("Environment variables for the MCP server"),
    url: z.string().nullable().optional().describe("URL of the MCP server (for sse or http type)"),
    headers: z.record(z.string(), z.string()).default({}).describe("HTTP headers to send (for sse or http type)"),
    oauth: McpOAuthConfigSchema.nullable().optional().describe("OAuth configuration (for sse or http type)"),
    description: z.string().default("").describe("Human-readable description of what this MCP server provides"),
}).passthrough();

export type McpServerConfig = z.infer<typeof McpServerConfigSchema>;

export const SkillStateConfigSchema = z.object({
    enabled: z.boolean().default(true).describe("Whether this skill is enabled"),
});

export type SkillStateConfig = z.infer<typeof SkillStateConfigSchema>;

export const ExtensionsConfigSchema = z.object({
    mcpServers: z.record(z.string(), McpServerConfigSchema).default({}).describe("Map of MCP server name to configuration"),
    skills: z.record(z.string(), SkillStateConfigSchema).default({}).describe("Map of skill name to state configuration"),
}).passthrough();

export type ExtensionsConfigType = z.infer<typeof ExtensionsConfigSchema>;

export class ExtensionsConfig {
    public mcpServers: Record<string, McpServerConfig>;
    public skills: Record<string, SkillStateConfig>;

    constructor(data: ExtensionsConfigType) {
        this.mcpServers = data.mcpServers;
        this.skills = data.skills;
    }

    static resolveConfigPath(configPath?: string | null): string | null {
        if (configPath) {
            const p = path.resolve(configPath);
            if (!fs.existsSync(p)) {
                throw new Error(`Extensions config file specified by param 'configPath' not found at ${p}`);
            }
            return p;
        }

        const envPath = process.env.DEER_FLOW_EXTENSIONS_CONFIG_PATH;
        if (envPath) {
            const p = path.resolve(envPath);
            if (!fs.existsSync(p)) {
                throw new Error(`Extensions config file specified by environment variable 'DEER_FLOW_EXTENSIONS_CONFIG_PATH' not found at ${p}`);
            }
            return p;
        }

        const cwd = process.cwd();
        let p = path.join(cwd, "extensions_config.json");
        if (fs.existsSync(p)) return p;

        p = path.join(path.dirname(cwd), "extensions_config.json");
        if (fs.existsSync(p)) return p;

        p = path.join(cwd, "mcp_config.json");
        if (fs.existsSync(p)) return p;

        p = path.join(path.dirname(cwd), "mcp_config.json");
        if (fs.existsSync(p)) return p;

        return null;
    }

    static resolveEnvVariables(config: any): any {
        if (typeof config === 'string') {
            if (config.startsWith('$')) {
                const envValue = process.env[config.slice(1)];
                if (envValue === undefined) {
                    throw new Error(`Environment variable ${config.slice(1)} not found for config value ${config}`);
                }
                return envValue;
            }
            return config;
        } else if (Array.isArray(config)) {
            return config.map(item => ExtensionsConfig.resolveEnvVariables(item));
        } else if (config !== null && typeof config === 'object') {
            const resolvedConfig: any = {};
            for (const [key, value] of Object.entries(config)) {
                resolvedConfig[key] = ExtensionsConfig.resolveEnvVariables(value);
            }
            return resolvedConfig;
        }
        return config;
    }

    static fromFile(configPath?: string | null): ExtensionsConfig {
        const resolvedPath = ExtensionsConfig.resolveConfigPath(configPath);
        if (!resolvedPath) {
            return new ExtensionsConfig(ExtensionsConfigSchema.parse({}));
        }

        const rawData = fs.readFileSync(resolvedPath, 'utf8');
        let configData = JSON.parse(rawData);

        configData = ExtensionsConfig.resolveEnvVariables(configData);

        // Zod validates and provides defaults
        const parsedData = ExtensionsConfigSchema.parse(configData);
        return new ExtensionsConfig(parsedData);
    }

    getEnabledMcpServers(): Record<string, McpServerConfig> {
        const result: Record<string, McpServerConfig> = {};
        for (const [name, config] of Object.entries(this.mcpServers)) {
            if (config.enabled) {
                result[name] = config;
            }
        }
        return result;
    }

    isSkillEnabled(skillName: string, skillCategory: string): boolean {
        const skillConfig = this.skills[skillName];
        if (!skillConfig) {
            return skillCategory === "public" || skillCategory === "custom";
        }
        return skillConfig.enabled;
    }
}

let _extensionsConfig: ExtensionsConfig | null = null;

export function getExtensionsConfig(): ExtensionsConfig {
    if (_extensionsConfig === null) {
        _extensionsConfig = ExtensionsConfig.fromFile();
    }
    return _extensionsConfig;
}

export function reloadExtensionsConfig(configPath?: string | null): ExtensionsConfig {
    _extensionsConfig = ExtensionsConfig.fromFile(configPath);
    return _extensionsConfig;
}

export function resetExtensionsConfig(): void {
    _extensionsConfig = null;
}

export function setExtensionsConfig(config: ExtensionsConfig): void {
    _extensionsConfig = config;
}
