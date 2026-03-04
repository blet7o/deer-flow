import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'yaml';
import { z } from 'zod';
import * as dotenv from 'dotenv';

import { ExtensionsConfig, ExtensionsConfigSchema } from './extensions_config';
import { loadMemoryConfigFromDict, MemoryConfigSchema } from './memory_config';
import { ModelConfigSchema, ModelConfig } from './model_config';
import { SandboxConfigSchema, SandboxConfig } from './sandbox_config';
import { SkillsConfigSchema, SkillsConfig, SkillsConfigType } from './skills_config';
import { loadSubagentsConfigFromDict, SubagentsAppConfigSchema } from './subagents_config';
import { loadSummarizationConfigFromDict, SummarizationConfigSchema } from './summarization_config';
import { loadTitleConfigFromDict, TitleConfigSchema } from './title_config';
import { ToolConfigSchema, ToolConfig, ToolGroupConfigSchema, ToolGroupConfig } from './tool_config';

dotenv.config();

export const AppConfigSchema = z.object({
    models: z.array(ModelConfigSchema).default([]).describe("Available models"),
    sandbox: SandboxConfigSchema.describe("Sandbox configuration"),
    tools: z.array(ToolConfigSchema).default([]).describe("Available tools"),
    tool_groups: z.array(ToolGroupConfigSchema).default([]).describe("Available tool groups"),
    skills: SkillsConfigSchema.default({ container_path: "/mnt/skills" }).describe("Skills configuration"),
    extensions: ExtensionsConfigSchema.default({ mcpServers: {}, skills: {} }).describe("Extensions configuration (MCP servers and skills state)"),
}).passthrough();

export type AppConfigType = z.infer<typeof AppConfigSchema>;

export class AppConfig {
    public models: ModelConfig[];
    public sandbox: SandboxConfig;
    public tools: ToolConfig[];
    public tool_groups: ToolGroupConfig[];
    public skills: SkillsConfig;
    public extensions: ExtensionsConfig;

    constructor(data: AppConfigType) {
        this.models = data.models;
        this.sandbox = data.sandbox;
        this.tools = data.tools;
        this.tool_groups = data.tool_groups;
        this.skills = new SkillsConfig(data.skills);
        this.extensions = new ExtensionsConfig(data.extensions);
    }

    static resolveConfigPath(configPath?: string | null): string {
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

    static resolveEnvVariables(config: any): any {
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
        } else if (Array.isArray(config)) {
            return config.map(item => AppConfig.resolveEnvVariables(item));
        } else if (config !== null && typeof config === 'object') {
            const resolvedConfig: any = {};
            for (const [key, value] of Object.entries(config)) {
                resolvedConfig[key] = AppConfig.resolveEnvVariables(value);
            }
            return resolvedConfig;
        }
        return config;
    }

    static fromFile(configPath?: string | null): AppConfig {
        const resolvedPath = AppConfig.resolveConfigPath(configPath);
        const fileContent = fs.readFileSync(resolvedPath, 'utf8');
        let configData = yaml.parse(fileContent);

        configData = AppConfig.resolveEnvVariables(configData);

        if (configData.title) {
            loadTitleConfigFromDict(configData.title);
        }

        if (configData.summarization) {
            loadSummarizationConfigFromDict(configData.summarization);
        }

        if (configData.memory) {
            loadMemoryConfigFromDict(configData.memory);
        }

        if (configData.subagents) {
            loadSubagentsConfigFromDict(configData.subagents);
        }

        const extensionsConfig = ExtensionsConfig.fromFile();
        configData.extensions = {
            mcpServers: extensionsConfig.mcpServers,
            skills: extensionsConfig.skills,
        };

        const parsedData = AppConfigSchema.parse(configData);
        return new AppConfig(parsedData);
    }

    getModelConfig(name: string): ModelConfig | null {
        return this.models.find(model => model.name === name) || null;
    }

    getToolConfig(name: string): ToolConfig | null {
        return this.tools.find(tool => tool.name === name) || null;
    }

    getToolGroupConfig(name: string): ToolGroupConfig | null {
        return this.tool_groups.find(group => group.name === name) || null;
    }
}

let _appConfig: AppConfig | null = null;

export function getAppConfig(): AppConfig {
    if (_appConfig === null) {
        _appConfig = AppConfig.fromFile();
    }
    return _appConfig;
}

export function reloadAppConfig(configPath?: string | null): AppConfig {
    _appConfig = AppConfig.fromFile(configPath);
    return _appConfig;
}

export function resetAppConfig(): void {
    _appConfig = null;
}

export function setAppConfig(config: AppConfig): void {
    _appConfig = config;
}
