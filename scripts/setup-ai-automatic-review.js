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
  let res = spawnSync(cmd, args, { stdio: opts.capture ? 'pipe' : 'inherit', cwd: opts.cwd || repoRoot, shell: opts.shell || false, encoding: 'utf-8' });

  // Windows-specific fallback for npm ENOENT (some environments don't resolve shim without shell)
  if (res.error && res.error.code === 'ENOENT' && process.platform === 'win32') {
    if (cmd === 'npm') {
      log('Primary spawn of "npm" failed with ENOENT on Windows. Attempting fallbacks (npm.cmd, cmd /c npm)...');
      // Try npm.cmd directly
      res = spawnSync('npm.cmd', args, { stdio: opts.capture ? 'pipe' : 'inherit', cwd: opts.cwd || repoRoot, shell: false, encoding: 'utf-8' });
      if (res.error && res.error.code === 'ENOENT') {
        // Final fallback: run through command shell
        res = spawnSync('cmd', ['/c', 'npm', ...args], { stdio: opts.capture ? 'pipe' : 'inherit', cwd: opts.cwd || repoRoot, shell: false, encoding: 'utf-8' });
      }
    }
  }

  if (res.error) fail(res.error.message);
  if (opts.capture) return res; // caller handles status
  if (res.status !== 0) fail(`${cmd} ${args.join(' ')} exited with code ${res.status}`);
  return res;
}

// Basic env validation
['git', 'npm'].forEach(bin => {
  const which = spawnSync(process.platform === 'win32' ? 'where' : 'which', [bin], { stdio: 'ignore' });
  if (which.status !== 0) fail(`${bin} not found in PATH`);
});

if (!existsSync(resolve(repoRoot, '.git'))) fail('Must be run from the git repository root');

log('Updating submodules (recursive)...');
let submoduleAttempt = run('git', ['submodule', 'update', '--init', '--recursive'], { capture: true });

const SSL_ERROR_SNIPPET = 'SSL certificate problem: self signed certificate in certificate chain';
const SSL_ERROR_PREFIX = 'SSL certificate problem';
if (submoduleAttempt.status !== 0) {
  const combined = `${submoduleAttempt.stdout || ''}\n${submoduleAttempt.stderr || ''}`;
  if (process.platform === 'win32' && (combined.includes(SSL_ERROR_SNIPPET) || combined.includes(SSL_ERROR_PREFIX))) {
    log('Detected Git SSL certificate issue. Applying schannel backend fix automatically...');
    run('git', ['config', '--global', 'http.sslbackend', 'schannel']);
    log('Retrying submodule update after applying schannel backend fix...');
    submoduleAttempt = run('git', ['submodule', 'update', '--init', '--recursive'], { capture: true });
  }
  if (submoduleAttempt.status !== 0) {
    // Emit captured output for debugging before failing
    process.stderr.write(submoduleAttempt.stdout || '');
    process.stderr.write(submoduleAttempt.stderr || '');
    fail('Submodule update failed. A Git SSL certificate issue may persist even after applying the schannel backend fix. Validate corporate/root certificates or manually run: git config --global http.sslbackend schannel');
  }
}
// If capture succeeded, output wasn't inherited; give a concise success note
if (submoduleAttempt.status === 0 && submoduleAttempt.stdout) {
  log('Submodule update completed.');
}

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
