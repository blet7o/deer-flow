import { z } from 'zod';
import * as path from 'path';

export const SkillsConfigSchema = z.object({
    path: z.string().nullable().optional().describe("Path to skills directory. If not specified, defaults to ../skills relative to backend directory"),
    container_path: z.string().default("/mnt/skills").describe("Path where skills are mounted in the sandbox container"),
});

export type SkillsConfigType = z.infer<typeof SkillsConfigSchema>;

export class SkillsConfig {
    public path: string | null | undefined;
    public container_path: string;

    constructor(data: SkillsConfigType) {
        this.path = data.path;
        this.container_path = data.container_path;
    }

    /**
     * Get the resolved skills directory path.
     *
     * Returns:
     *     Path to the skills directory
     */
    getSkillsPath(): string {
        if (this.path) {
            // Use configured path (can be absolute or relative)
            if (path.isAbsolute(this.path)) {
                return path.resolve(this.path);
            } else {
                // If relative, resolve from current working directory
                return path.resolve(process.cwd(), this.path);
            }
        } else {
            // Default: ../skills relative to backend directory
            // Replicating get_skills_root_path logic inline or assuming it's path.resolve(process.cwd(), '../skills')
            return path.resolve(process.cwd(), '..', 'skills');
        }
    }

    /**
     * Get the full container path for a specific skill.
     *
     * Args:
     *     skillName: Name of the skill (directory name)
     *     category: Category of the skill (public or custom)
     *
     * Returns:
     *     Full path to the skill in the container
     */
    getSkillContainerPath(skillName: string, category: string = "public"): string {
        // use posix join for container paths
        return path.posix.join(this.container_path, category, skillName);
    }
}
