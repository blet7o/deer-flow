"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ToolConfigSchema = exports.ToolGroupConfigSchema = void 0;
const zod_1 = require("zod");
exports.ToolGroupConfigSchema = zod_1.z.object({
    name: zod_1.z.string().describe("Unique name for the tool group"),
}).passthrough();
exports.ToolConfigSchema = zod_1.z.object({
    name: zod_1.z.string().describe("Unique name for the tool"),
    group: zod_1.z.string().describe("Group name for the tool"),
    use: zod_1.z.string().describe("Variable name of the tool provider (e.g. src.sandbox.tools:bash_tool)"),
}).passthrough();
