import { z } from 'zod';

export const ToolGroupConfigSchema = z.object({
    name: z.string().describe("Unique name for the tool group"),
}).passthrough();

export type ToolGroupConfig = z.infer<typeof ToolGroupConfigSchema>;

export const ToolConfigSchema = z.object({
    name: z.string().describe("Unique name for the tool"),
    group: z.string().describe("Group name for the tool"),
    use: z.string().describe("Variable name of the tool provider (e.g. src.sandbox.tools:bash_tool)"),
}).passthrough();

export type ToolConfig = z.infer<typeof ToolConfigSchema>;
