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
exports.SkillsConfig = exports.SkillsConfigSchema = void 0;
const zod_1 = require("zod");
const path = __importStar(require("path"));
exports.SkillsConfigSchema = zod_1.z.object({
    path: zod_1.z.string().nullable().optional().describe("Path to skills directory. If not specified, defaults to ../skills relative to backend directory"),
    container_path: zod_1.z.string().default("/mnt/skills").describe("Path where skills are mounted in the sandbox container"),
});
class SkillsConfig {
    path;
    container_path;
    constructor(data) {
        this.path = data.path;
        this.container_path = data.container_path;
    }
    /**
     * Get the resolved skills directory path.
     *
     * Returns:
     *     Path to the skills directory
     */
    getSkillsPath() {
        if (this.path) {
            // Use configured path (can be absolute or relative)
            if (path.isAbsolute(this.path)) {
                return path.resolve(this.path);
            }
            else {
                // If relative, resolve from current working directory
                return path.resolve(process.cwd(), this.path);
            }
        }
        else {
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
    getSkillContainerPath(skillName, category = "public") {
        // use posix join for container paths
        return path.posix.join(this.container_path, category, skillName);
    }
}
exports.SkillsConfig = SkillsConfig;
