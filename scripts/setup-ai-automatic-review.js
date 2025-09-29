#!/usr/bin/env node
/**
 * Unified cross-platform setup script (no external .sh / .ps1 required).
 * Steps:
 *  1. git submodule update --init --recursive
 *  2. npm ci --legacy-peer-deps (or npm install --legacy-peer-deps if no lock file)
 *  3. npm run build (inside submodule)
 */

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const repoRoot = resolve(__dirname, '..');
const submodulePath = resolve(repoRoot, 'tools/mcp/bitbucket-server-mcp-server');

function log(msg) { process.stdout.write(`[ai-review-setup] ${msg}\n`); }
function fail(msg) { process.stderr.write(`[ai-review-setup][error] ${msg}\n`); process.exit(1); }

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, { stdio: 'inherit', cwd: opts.cwd || repoRoot, shell: opts.shell || false });
  if (res.error) fail(res.error.message);
  if (res.status !== 0) fail(`${cmd} ${args.join(' ')} exited with code ${res.status}`);
}

// Basic env validation
['git', 'npm'].forEach(bin => {
  const which = spawnSync(process.platform === 'win32' ? 'where' : 'which', [bin], { stdio: 'ignore' });
  if (which.status !== 0) fail(`${bin} not found in PATH`);
});

if (!existsSync(resolve(repoRoot, '.git'))) fail('Must be run from the git repository root');

log('Updating submodules (recursive)...');
run('git', ['submodule', 'update', '--init', '--recursive']);

if (!existsSync(submodulePath)) fail(`Submodule directory missing after update: ${submodulePath}`);

// Install dependencies
const hasLock = existsSync(resolve(submodulePath, 'package-lock.json'));
if (hasLock) {
  log('Running npm ci --legacy-peer-deps');
  run('npm', ['ci', '--legacy-peer-deps'], { cwd: submodulePath });
} else {
  log('Running npm install --legacy-peer-deps (no package-lock.json)');
  run('npm', ['install', '--legacy-peer-deps'], { cwd: submodulePath });
}

log('Building submodule (npm run build)');
run('npm', ['run', 'build'], { cwd: submodulePath });

log('AI automatic review submodule setup completed successfully.');
