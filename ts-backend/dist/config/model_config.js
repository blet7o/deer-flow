"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModelConfigSchema = void 0;
const zod_1 = require("zod");
exports.ModelConfigSchema = zod_1.z.object({
    name: zod_1.z.string().describe("Unique name for the model"),
    display_name: zod_1.z.string().nullable().optional().describe("Display name for the model"),
    description: zod_1.z.string().nullable().optional().describe("Description for the model"),
    use: zod_1.z.string().describe("Class path of the model provider (e.g. langchain_openai.ChatOpenAI)"),
    model: zod_1.z.string().describe("Model name"),
    supports_thinking: zod_1.z.boolean().default(false).describe("Whether the model supports thinking"),
    supports_reasoning_effort: zod_1.z.boolean().default(false).describe("Whether the model supports reasoning effort"),
    when_thinking_enabled: zod_1.z.record(zod_1.z.string(), zod_1.z.any()).nullable().optional().describe("Extra settings to be passed to the model when thinking is enabled"),
    supports_vision: zod_1.z.boolean().default(false).describe("Whether the model supports vision/image inputs"),
}).passthrough(); // allows extra fields, mimicking pydantic's extra="allow"
