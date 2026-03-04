import * as fs from 'fs';
import * as path from 'path';
import { AppConfig, getAppConfig, reloadAppConfig, resetAppConfig } from '../src/config/app_config';
import { ExtensionsConfig, getExtensionsConfig, reloadExtensionsConfig, resetExtensionsConfig } from '../src/config/extensions_config';

describe('Config parsing and loading', () => {
    const configPath = path.join(__dirname, 'test_config.yaml');
    const extensionsConfigPath = path.join(__dirname, 'test_extensions_config.json');

    beforeAll(() => {
        // Create dummy config.yaml
        const yamlContent = `
models:
  - name: gpt-4o
    display_name: GPT-4o
    use: langchain_openai:ChatOpenAI
    model: gpt-4o
    supports_thinking: false
    supports_vision: true

sandbox:
  use: src.sandbox.local:LocalSandboxProvider
  environment:
    TEST_ENV: $TEST_ENV_VAR

tools:
  - name: bash
    group: system
    use: src.sandbox.tools:bash_tool

tool_groups:
  - name: system
`;
        fs.writeFileSync(configPath, yamlContent);

        // Create dummy extensions_config.json
        const jsonContent = {
            mcpServers: {
                github: {
                    enabled: true,
                    type: "stdio",
                    command: "npx",
                    args: ["-y", "@modelcontextprotocol/server-github"],
                    env: { "GITHUB_TOKEN": "$GITHUB_TOKEN" }
                }
            },
            skills: {
                "pdf-processing": { "enabled": true }
            }
        };
        fs.writeFileSync(extensionsConfigPath, JSON.stringify(jsonContent, null, 2));

        // Set env vars
        process.env.DEER_FLOW_CONFIG_PATH = configPath;
        process.env.DEER_FLOW_EXTENSIONS_CONFIG_PATH = extensionsConfigPath;
        process.env.TEST_ENV_VAR = 'resolved_value';
        process.env.GITHUB_TOKEN = 'secret_token';
    });

    afterAll(() => {
        // Cleanup
        if (fs.existsSync(configPath)) fs.unlinkSync(configPath);
        if (fs.existsSync(extensionsConfigPath)) fs.unlinkSync(extensionsConfigPath);

        delete process.env.DEER_FLOW_CONFIG_PATH;
        delete process.env.DEER_FLOW_EXTENSIONS_CONFIG_PATH;
        delete process.env.TEST_ENV_VAR;
        delete process.env.GITHUB_TOKEN;
    });

    beforeEach(() => {
        resetAppConfig();
        resetExtensionsConfig();
    });

    test('Loads AppConfig and resolves env variables correctly', () => {
        const config = getAppConfig();

        expect(config.models.length).toBe(1);
        expect(config.models[0].name).toBe('gpt-4o');

        expect(config.sandbox.use).toBe('src.sandbox.local:LocalSandboxProvider');
        expect(config.sandbox.environment['TEST_ENV']).toBe('resolved_value'); // Checking env resolution

        expect(config.tools.length).toBe(1);
        expect(config.tools[0].name).toBe('bash');
    });

    test('Loads ExtensionsConfig and resolves env variables correctly', () => {
        const extConfig = getExtensionsConfig();

        expect(extConfig.mcpServers['github'].enabled).toBe(true);
        expect(extConfig.mcpServers['github'].env['GITHUB_TOKEN']).toBe('secret_token'); // Checking env resolution

        expect(extConfig.skills['pdf-processing'].enabled).toBe(true);
    });

    test('AppConfig merges ExtensionsConfig correctly', () => {
        const appConfig = getAppConfig();
        expect(appConfig.extensions.mcpServers['github']).toBeDefined();
        expect(appConfig.extensions.mcpServers['github'].env['GITHUB_TOKEN']).toBe('secret_token');
    });
});
