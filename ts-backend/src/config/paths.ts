import * as path from 'path';
import * as fs from 'fs';

// Virtual path prefix seen by agents inside the sandbox
export const VIRTUAL_PATH_PREFIX = '/mnt/user-data';

const SAFE_THREAD_ID_RE = /^[A-Za-z0-9_\-]+$/;

export class Paths {
    private _baseDir: string | null;

    /**
     * Centralized path configuration for DeerFlow application data.
     */
    constructor(baseDir?: string | null) {
        this._baseDir = baseDir ? path.resolve(baseDir) : null;
    }

    /**
     * Root directory for all application data.
     */
    get baseDir(): string {
        if (this._baseDir !== null) {
            return this._baseDir;
        }

        const envHome = process.env.DEER_FLOW_HOME;
        if (envHome) {
            return path.resolve(envHome);
        }

        const cwd = process.cwd();
        const cwdName = path.basename(cwd);
        if (cwdName === 'backend' || fs.existsSync(path.join(cwd, 'package.json')) || fs.existsSync(path.join(cwd, 'pyproject.toml'))) {
            return path.join(cwd, '.deer-flow');
        }

        // Fallback to user home
        const homeDir = process.env.HOME || process.env.USERPROFILE || '';
        return path.join(homeDir, '.deer-flow');
    }

    /**
     * Path to the persisted memory file: `{base_dir}/memory.json`
     */
    get memoryFile(): string {
        return path.join(this.baseDir, 'memory.json');
    }

    /**
     * Host path for a thread's data: `{base_dir}/threads/{thread_id}/`
     */
    threadDir(threadId: string): string {
        if (!SAFE_THREAD_ID_RE.test(threadId)) {
            throw new Error(`Invalid thread_id '${threadId}': only alphanumeric characters, hyphens, and underscores are allowed.`);
        }
        return path.join(this.baseDir, 'threads', threadId);
    }

    /**
     * Host path for the agent's workspace directory.
     */
    sandboxWorkDir(threadId: string): string {
        return path.join(this.threadDir(threadId), 'user-data', 'workspace');
    }

    /**
     * Host path for user-uploaded files.
     */
    sandboxUploadsDir(threadId: string): string {
        return path.join(this.threadDir(threadId), 'user-data', 'uploads');
    }

    /**
     * Host path for agent-generated artifacts.
     */
    sandboxOutputsDir(threadId: string): string {
        return path.join(this.threadDir(threadId), 'user-data', 'outputs');
    }

    /**
     * Host path for the user-data root.
     */
    sandboxUserDataDir(threadId: string): string {
        return path.join(this.threadDir(threadId), 'user-data');
    }

    /**
     * Create all standard sandbox directories for a thread.
     */
    ensureThreadDirs(threadId: string): void {
        fs.mkdirSync(this.sandboxWorkDir(threadId), { recursive: true });
        fs.mkdirSync(this.sandboxUploadsDir(threadId), { recursive: true });
        fs.mkdirSync(this.sandboxOutputsDir(threadId), { recursive: true });
    }

    /**
     * Resolve a sandbox virtual path to the actual host filesystem path.
     */
    resolveVirtualPath(threadId: string, virtualPath: string): string {
        let stripped = virtualPath.replace(/^\/+/, '');
        const prefix = VIRTUAL_PATH_PREFIX.replace(/^\/+/, '');

        if (stripped !== prefix && !stripped.startsWith(prefix + '/')) {
            throw new Error(`Path must start with /${prefix}`);
        }

        const relativePath = stripped.slice(prefix.length).replace(/^\/+/, '');
        const base = path.resolve(this.sandboxUserDataDir(threadId));
        const actual = path.resolve(base, relativePath);

        // Path traversal check
        if (!actual.startsWith(base)) {
            throw new Error('Access denied: path traversal detected');
        }

        return actual;
    }
}

// ── Singleton ────────────────────────────────────────────────────────────
let _paths: Paths | null = null;

export function getPaths(): Paths {
    if (_paths === null) {
        _paths = new Paths();
    }
    return _paths;
}
