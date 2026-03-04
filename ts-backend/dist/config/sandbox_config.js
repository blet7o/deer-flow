"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SandboxConfigSchema = exports.VolumeMountConfigSchema = void 0;
const zod_1 = require("zod");
exports.VolumeMountConfigSchema = zod_1.z.object({
    host_path: zod_1.z.string().describe("Path on the host machine"),
    container_path: zod_1.z.string().describe("Path inside the container"),
    read_only: zod_1.z.boolean().default(false).describe("Whether the mount is read-only"),
});
exports.SandboxConfigSchema = zod_1.z.object({
    use: zod_1.z.string().describe("Class path of the sandbox provider (e.g. src.sandbox.local:LocalSandboxProvider)"),
    image: zod_1.z.string().nullable().optional().describe("Docker image to use for the sandbox container"),
    port: zod_1.z.number().int().nullable().optional().describe("Base port for sandbox containers"),
    base_url: zod_1.z.string().nullable().optional().describe("If set, uses existing sandbox at this URL instead of starting new container"),
    auto_start: zod_1.z.boolean().nullable().optional().describe("Whether to automatically start Docker container"),
    container_prefix: zod_1.z.string().nullable().optional().describe("Prefix for container names"),
    idle_timeout: zod_1.z.number().int().nullable().optional().describe("Idle timeout in seconds before sandbox is released (default: 600 = 10 minutes). Set to 0 to disable."),
    mounts: zod_1.z.array(exports.VolumeMountConfigSchema).default([]).describe("List of volume mounts to share directories between host and container"),
    environment: zod_1.z.record(zod_1.z.string(), zod_1.z.string()).default({}).describe("Environment variables to inject into the sandbox container. Values starting with $ will be resolved from host environment variables."),
}).passthrough();
