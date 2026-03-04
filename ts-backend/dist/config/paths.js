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
exports.Paths = exports.VIRTUAL_PATH_PREFIX = void 0;
exports.getPaths = getPaths;
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
// Virtual path prefix seen by agents inside the sandbox
exports.VIRTUAL_PATH_PREFIX = '/mnt/user-data';
const SAFE_THREAD_ID_RE = /^[A-Za-z0-9_\-]+$/;
class Paths {
    _baseDir;
    /**
     * Centralized path configuration for DeerFlow application data.
     */
    constructor(baseDir) {
        this._baseDir = baseDir ? path.resolve(baseDir) : null;
    }
    /**
     * Root directory for all application data.
     */
    get baseDir() {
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
    get memoryFile() {
        return path.join(this.baseDir, 'memory.json');
    }
    /**
     * Host path for a thread's data: `{base_dir}/threads/{thread_id}/`
     */
    threadDir(threadId) {
        if (!SAFE_THREAD_ID_RE.test(threadId)) {
            throw new Error(`Invalid thread_id '${threadId}': only alphanumeric characters, hyphens, and underscores are allowed.`);
        }
        return path.join(this.baseDir, 'threads', threadId);
    }
    /**
     * Host path for the agent's workspace directory.
     */
    sandboxWorkDir(threadId) {
        return path.join(this.threadDir(threadId), 'user-data', 'workspace');
    }
    /**
     * Host path for user-uploaded files.
     */
    sandboxUploadsDir(threadId) {
        return path.join(this.threadDir(threadId), 'user-data', 'uploads');
    }
    /**
     * Host path for agent-generated artifacts.
     */
    sandboxOutputsDir(threadId) {
        return path.join(this.threadDir(threadId), 'user-data', 'outputs');
    }
    /**
     * Host path for the user-data root.
     */
    sandboxUserDataDir(threadId) {
        return path.join(this.threadDir(threadId), 'user-data');
    }
    /**
     * Create all standard sandbox directories for a thread.
     */
    ensureThreadDirs(threadId) {
        fs.mkdirSync(this.sandboxWorkDir(threadId), { recursive: true });
        fs.mkdirSync(this.sandboxUploadsDir(threadId), { recursive: true });
        fs.mkdirSync(this.sandboxOutputsDir(threadId), { recursive: true });
    }
    /**
     * Resolve a sandbox virtual path to the actual host filesystem path.
     */
    resolveVirtualPath(threadId, virtualPath) {
        let stripped = virtualPath.replace(/^\/+/, '');
        const prefix = exports.VIRTUAL_PATH_PREFIX.replace(/^\/+/, '');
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
exports.Paths = Paths;
// ── Singleton ────────────────────────────────────────────────────────────
let _paths = null;
function getPaths() {
    if (_paths === null) {
        _paths = new Paths();
    }
    return _paths;
}
