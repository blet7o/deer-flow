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
exports.AppConfig = exports.AppConfigSchema = void 0;
exports.getAppConfig = getAppConfig;
exports.reloadAppConfig = reloadAppConfig;
exports.resetAppConfig = resetAppConfig;
exports.setAppConfig = setAppConfig;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const yaml = __importStar(require("yaml"));
const zod_1 = require("zod");
const dotenv = __importStar(require("dotenv"));
const extensions_config_1 = require("./extensions_config");
const memory_config_1 = require("./memory_config");
const model_config_1 = require("./model_config");
const sandbox_config_1 = require("./sandbox_config");
const skills_config_1 = require("./skills_config");
const subagents_config_1 = require("./subagents_config");
const summarization_config_1 = require("./summarization_config");
const title_config_1 = require("./title_config");
const tool_config_1 = require("./tool_config");
dotenv.config();
exports.AppConfigSchema = zod_1.z.object({
    models: zod_1.z.array(model_config_1.ModelConfigSchema).default([]).describe("Available models"),
    sandbox: sandbox_config_1.SandboxConfigSchema.describe("Sandbox configuration"),
    tools: zod_1.z.array(tool_config_1.ToolConfigSchema).default([]).describe("Available tools"),
    tool_groups: zod_1.z.array(tool_config_1.ToolGroupConfigSchema).default([]).describe("Available tool groups"),
    skills: skills_config_1.SkillsConfigSchema.default({ container_path: "/mnt/skills" }).describe("Skills configuration"),
    extensions: extensions_config_1.ExtensionsConfigSchema.default({ mcpServers: {}, skills: {} }).describe("Extensions configuration (MCP servers and skills state)"),
}).passthrough();
class AppConfig {
    models;
    sandbox;
    tools;
    tool_groups;
    skills;
    extensions;
    constructor(data) {
        this.models = data.models;
        this.sandbox = data.sandbox;
        this.tools = data.tools;
        this.tool_groups = data.tool_groups;
        this.skills = new skills_config_1.SkillsConfig(data.skills);
        this.extensions = new extensions_config_1.ExtensionsConfig(data.extensions);
    }
    static resolveConfigPath(configPath) {
        if (configPath) {
            const p = path.resolve(configPath);
            if (!fs.existsSync(p)) {
                throw new Error(`Config file specified by param 'configPath' not found at ${p}`);
            }
            return p;
        }
        const envPath = process.env.DEER_FLOW_CONFIG_PATH;
        if (envPath) {
            const p = path.resolve(envPath);
            if (!fs.existsSync(p)) {
                throw new Error(`Config file specified by environment variable 'DEER_FLOW_CONFIG_PATH' not found at ${p}`);
            }
            return p;
        }
        const cwd = process.cwd();
        let p = path.join(cwd, "config.yaml");
        if (!fs.existsSync(p)) {
            p = path.join(path.dirname(cwd), "config.yaml");
            if (!fs.existsSync(p)) {
                throw new Error("`config.yaml` file not found at the current directory nor its parent directory");
            }
        }
        return p;
    }
    static resolveEnvVariables(config) {
        if (typeof config === 'string') {
            if (config.startsWith('$')) {
                const envName = config.slice(1);
                const envValue = process.env[envName];
                if (envValue === undefined) {
                    throw new Error(`Environment variable ${envName} not found for config value ${config}`);
                }
                return envValue;
            }
            return config;
        }
        else if (Array.isArray(config)) {
            return config.map(item => AppConfig.resolveEnvVariables(item));
        }
        else if (config !== null && typeof config === 'object') {
            const resolvedConfig = {};
            for (const [key, value] of Object.entries(config)) {
                resolvedConfig[key] = AppConfig.resolveEnvVariables(value);
            }
            return resolvedConfig;
        }
        return config;
    }
    static fromFile(configPath) {
        const resolvedPath = AppConfig.resolveConfigPath(configPath);
        const fileContent = fs.readFileSync(resolvedPath, 'utf8');
        let configData = yaml.parse(fileContent);
        configData = AppConfig.resolveEnvVariables(configData);
        if (configData.title) {
            (0, title_config_1.loadTitleConfigFromDict)(configData.title);
        }
        if (configData.summarization) {
            (0, summarization_config_1.loadSummarizationConfigFromDict)(configData.summarization);
        }
        if (configData.memory) {
            (0, memory_config_1.loadMemoryConfigFromDict)(configData.memory);
        }
        if (configData.subagents) {
            (0, subagents_config_1.loadSubagentsConfigFromDict)(configData.subagents);
        }
        const extensionsConfig = extensions_config_1.ExtensionsConfig.fromFile();
        configData.extensions = {
            mcpServers: extensionsConfig.mcpServers,
            skills: extensionsConfig.skills,
        };
        const parsedData = exports.AppConfigSchema.parse(configData);
        return new AppConfig(parsedData);
    }
    getModelConfig(name) {
        return this.models.find(model => model.name === name) || null;
    }
    getToolConfig(name) {
        return this.tools.find(tool => tool.name === name) || null;
    }
    getToolGroupConfig(name) {
        return this.tool_groups.find(group => group.name === name) || null;
    }
}
exports.AppConfig = AppConfig;
let _appConfig = null;
function getAppConfig() {
    if (_appConfig === null) {
        _appConfig = AppConfig.fromFile();
    }
    return _appConfig;
}
function reloadAppConfig(configPath) {
    _appConfig = AppConfig.fromFile(configPath);
    return _appConfig;
}
function resetAppConfig() {
    _appConfig = null;
}
function setAppConfig(config) {
    _appConfig = config;
}
