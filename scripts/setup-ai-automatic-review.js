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

/**
 * Core command runner with enhanced Windows resilience for npm.*
 * Adds layered fallbacks & richer diagnostics (opt-in via AI_REVIEW_SETUP_DEBUG=1).
 */
function run(cmd, args, opts = {}) {
  const debug = process.env.AI_REVIEW_SETUP_DEBUG === '1';
  const cwd = opts.cwd || repoRoot;
  const baseSpawn = (command, a, override = {}) => {
    if (debug) log(`DEBUG spawn: ${command} ${a.join(' ')} (shell=${override.shell ?? opts.shell ?? false})`);
    return spawnSync(command, a, {
      stdio: opts.capture ? 'pipe' : 'inherit',
      cwd,
      shell: override.shell ?? opts.shell ?? false,
      encoding: 'utf-8'
    });
  };

  let res = baseSpawn(cmd, args);

  // Windows-specific fallback logic for npm resolution issues (ENOENT or EINVAL)
  if (process.platform === 'win32' && (cmd === 'npm' || cmd === 'npm.cmd')) {
    const needsFallback = res.error && (res.error.code === 'ENOENT' || res.error.code === 'EINVAL');
    if (needsFallback) {
      log(`Primary spawn of "${cmd}" failed with ${res.error.code} on Windows. Attempting extended fallbacks...`);

      const candidateExecutions = [];
      // 1. Direct npm.cmd (if not already tried)
      if (cmd !== 'npm.cmd') candidateExecutions.push({ kind: 'npm.cmd', fn: () => baseSpawn('npm.cmd', args) });
      // 2. Shell execution (quoting handles edge paths)
      candidateExecutions.push({ kind: 'shell npm', fn: () => baseSpawn(`npm`, args, { shell: true }) });
      // 3. cmd /c (legacy path)
      candidateExecutions.push({ kind: 'cmd /c npm', fn: () => baseSpawn('cmd', ['/c', 'npm', ...args]) });
      // 4. Use npx (sometimes works if npm shim blocked)
      candidateExecutions.push({ kind: 'npx passthrough', fn: () => baseSpawn('npx.cmd', ['--yes', 'npm', ...args]) });

      const errors = [];
      for (const attempt of candidateExecutions) {
        const r = attempt.fn();
        if (r.error) {
          errors.push(`${attempt.kind}: ${r.error.code || r.error.message}`);
          continue;
        }
        if (r.status === 0) { res = r; break; }
        errors.push(`${attempt.kind}: exit ${r.status}`);
      }

      if (res.error || res.status !== 0) {
        const pathDump = debug ? `PATH=${process.env.PATH}\n` : '';
        fail(`Unable to execute npm after fallbacks. Details: ${errors.join(' | ')}\n${pathDump}See troubleshooting steps: 1) Ensure Node.js installed and PATH includes npm directory 2) Run "where npm" manually 3) Check antivirus / endpoint protection blocking child process 4) Try launching a new PowerShell with Admin rights.`);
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
