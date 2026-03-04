"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExtensionsConfig = exports.ExtensionsConfigSchema = exports.SkillStateConfigSchema = exports.McpServerConfigSchema = exports.McpOAuthConfigSchema = void 0;
exports.getExtensionsConfig = getExtensionsConfig;
exports.reloadExtensionsConfig = reloadExtensionsConfig;
exports.resetExtensionsConfig = resetExtensionsConfig;
exports.setExtensionsConfig = setExtensionsConfig;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const zod_1 = require("zod");
const dotenv = __importStar(require("dotenv"));
dotenv.config();
exports.McpOAuthConfigSchema = zod_1.z.object({
    enabled: zod_1.z.boolean().default(true).describe("Whether OAuth token injection is enabled"),
    token_url: zod_1.z.string().describe("OAuth token endpoint URL"),
    grant_type: zod_1.z.enum(["client_credentials", "refresh_token"]).default("client_credentials").describe("OAuth grant type"),
    client_id: zod_1.z.string().nullable().optional().describe("OAuth client ID"),
    client_secret: zod_1.z.string().nullable().optional().describe("OAuth client secret"),
    refresh_token: zod_1.z.string().nullable().optional().describe("OAuth refresh token (for refresh_token grant)"),
    scope: zod_1.z.string().nullable().optional().describe("OAuth scope"),
    audience: zod_1.z.string().nullable().optional().describe("OAuth audience (provider-specific)"),
    token_field: zod_1.z.string().default("access_token").describe("Field name containing access token in token response"),
    token_type_field: zod_1.z.string().default("token_type").describe("Field name containing token type in token response"),
    expires_in_field: zod_1.z.string().default("expires_in").describe("Field name containing expiry (seconds) in token response"),
    default_token_type: zod_1.z.string().default("Bearer").describe("Default token type when missing in token response"),
    refresh_skew_seconds: zod_1.z.number().int().default(60).describe("Refresh token this many seconds before expiry"),
    extra_token_params: zod_1.z.record(zod_1.z.string(), zod_1.z.string()).default({}).describe("Additional form params sent to token endpoint"),
}).passthrough();
exports.McpServerConfigSchema = zod_1.z.object({
    enabled: zod_1.z.boolean().default(true).describe("Whether this MCP server is enabled"),
    type: zod_1.z.string().default("stdio").describe("Transport type: 'stdio', 'sse', or 'http'"),
    command: zod_1.z.string().nullable().optional().describe("Command to execute to start the MCP server (for stdio type)"),
    args: zod_1.z.array(zod_1.z.string()).default([]).describe("Arguments to pass to the command (for stdio type)"),
    env: zod_1.z.record(zod_1.z.string(), zod_1.z.string()).default({}).describe("Environment variables for the MCP server"),
    url: zod_1.z.string().nullable().optional().describe("URL of the MCP server (for sse or http type)"),
    headers: zod_1.z.record(zod_1.z.string(), zod_1.z.string()).default({}).describe("HTTP headers to send (for sse or http type)"),
    oauth: exports.McpOAuthConfigSchema.nullable().optional().describe("OAuth configuration (for sse or http type)"),
    description: zod_1.z.string().default("").describe("Human-readable description of what this MCP server provides"),
}).passthrough();
exports.SkillStateConfigSchema = zod_1.z.object({
    enabled: zod_1.z.boolean().default(true).describe("Whether this skill is enabled"),
});
exports.ExtensionsConfigSchema = zod_1.z.object({
    mcpServers: zod_1.z.record(zod_1.z.string(), exports.McpServerConfigSchema).default({}).describe("Map of MCP server name to configuration"),
    skills: zod_1.z.record(zod_1.z.string(), exports.SkillStateConfigSchema).default({}).describe("Map of skill name to state configuration"),
}).passthrough();
class ExtensionsConfig {
    mcpServers;
    skills;
    constructor(data) {
        this.mcpServers = data.mcpServers;
        this.skills = data.skills;
    }
    static resolveConfigPath(configPath) {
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
        if (fs.existsSync(p))
            return p;
        p = path.join(path.dirname(cwd), "extensions_config.json");
        if (fs.existsSync(p))
            return p;
        p = path.join(cwd, "mcp_config.json");
        if (fs.existsSync(p))
            return p;
        p = path.join(path.dirname(cwd), "mcp_config.json");
        if (fs.existsSync(p))
            return p;
        return null;
    }
    static resolveEnvVariables(config) {
        if (typeof config === 'string') {
            if (config.startsWith('$')) {
                const envValue = process.env[config.slice(1)];
                if (envValue === undefined) {
                    throw new Error(`Environment variable ${config.slice(1)} not found for config value ${config}`);
                }
                return envValue;
            }
            return config;
        }
        else if (Array.isArray(config)) {
            return config.map(item => ExtensionsConfig.resolveEnvVariables(item));
        }
        else if (config !== null && typeof config === 'object') {
            const resolvedConfig = {};
            for (const [key, value] of Object.entries(config)) {
                resolvedConfig[key] = ExtensionsConfig.resolveEnvVariables(value);
            }
            return resolvedConfig;
        }
        return config;
    }
    static fromFile(configPath) {
        const resolvedPath = ExtensionsConfig.resolveConfigPath(configPath);
        if (!resolvedPath) {
            return new ExtensionsConfig(exports.ExtensionsConfigSchema.parse({}));
        }
        const rawData = fs.readFileSync(resolvedPath, 'utf8');
        let configData = JSON.parse(rawData);
        configData = ExtensionsConfig.resolveEnvVariables(configData);
        // Zod validates and provides defaults
        const parsedData = exports.ExtensionsConfigSchema.parse(configData);
        return new ExtensionsConfig(parsedData);
    }
    getEnabledMcpServers() {
        const result = {};
        for (const [name, config] of Object.entries(this.mcpServers)) {
            if (config.enabled) {
                result[name] = config;
            }
        }
        return result;
    }
    isSkillEnabled(skillName, skillCategory) {
        const skillConfig = this.skills[skillName];
        if (!skillConfig) {
            return skillCategory === "public" || skillCategory === "custom";
        }
        return skillConfig.enabled;
    }
}
exports.ExtensionsConfig = ExtensionsConfig;
let _extensionsConfig = null;
function getExtensionsConfig() {
    if (_extensionsConfig === null) {
        _extensionsConfig = ExtensionsConfig.fromFile();
    }
    return _extensionsConfig;
}
function reloadExtensionsConfig(configPath) {
    _extensionsConfig = ExtensionsConfig.fromFile(configPath);
    return _extensionsConfig;
}
function resetExtensionsConfig() {
    _extensionsConfig = null;
}
function setExtensionsConfig(config) {
    _extensionsConfig = config;
}
