import { z } from 'zod';

export const VolumeMountConfigSchema = z.object({
    host_path: z.string().describe("Path on the host machine"),
    container_path: z.string().describe("Path inside the container"),
    read_only: z.boolean().default(false).describe("Whether the mount is read-only"),
});

export type VolumeMountConfig = z.infer<typeof VolumeMountConfigSchema>;

export const SandboxConfigSchema = z.object({
    use: z.string().describe("Class path of the sandbox provider (e.g. src.sandbox.local:LocalSandboxProvider)"),
    image: z.string().nullable().optional().describe("Docker image to use for the sandbox container"),
    port: z.number().int().nullable().optional().describe("Base port for sandbox containers"),
    base_url: z.string().nullable().optional().describe("If set, uses existing sandbox at this URL instead of starting new container"),
    auto_start: z.boolean().nullable().optional().describe("Whether to automatically start Docker container"),
    container_prefix: z.string().nullable().optional().describe("Prefix for container names"),
    idle_timeout: z.number().int().nullable().optional().describe("Idle timeout in seconds before sandbox is released (default: 600 = 10 minutes). Set to 0 to disable."),
    mounts: z.array(VolumeMountConfigSchema).default([]).describe("List of volume mounts to share directories between host and container"),
    environment: z.record(z.string(), z.string()).default({}).describe("Environment variables to inject into the sandbox container. Values starting with $ will be resolved from host environment variables."),
}).passthrough();

export type SandboxConfig = z.infer<typeof SandboxConfigSchema>;
