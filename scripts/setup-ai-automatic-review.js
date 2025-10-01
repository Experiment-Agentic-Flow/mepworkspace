#!/usr/bin/env node

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

/* -------------------------------------------------------------------------- */
/* Constants / Configuration                                                  */
/* -------------------------------------------------------------------------- */

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REPO_ROOT = resolve(__dirname, '..');

const CONFIG = Object.freeze({
  submoduleRel: 'tools/mcp/bitbucket-server-mcp-server',
  requiredBins: ['git', 'npm'],
  sslErrorSnippets: [
    'SSL certificate problem: self signed certificate in certificate chain',
    'SSL certificate problem'
  ],
  logPrefix: '[ai-review-setup]',
  errPrefix: '[ai-review-setup][error]'
});

const SUBMODULE_PATH = resolve(REPO_ROOT, CONFIG.submoduleRel);
const IS_WINDOWS = process.platform === 'win32';

const FLAGS = parseFlags(process.argv.slice(2));
const DEBUG = process.env.AI_REVIEW_SETUP_DEBUG === '1' || FLAGS.verbose;

/* -------------------------------------------------------------------------- */
/* Logging                                                                    */
/* -------------------------------------------------------------------------- */

const out = (msg) => process.stdout.write(`${CONFIG.logPrefix} ${msg}\n`);
const debug = (msg) => DEBUG && out(`DEBUG ${msg}`);
const err = (msg) => process.stderr.write(`${CONFIG.errPrefix} ${msg}\n`);

function fail(message, code = 1) {
  err(message);
  process.exitCode = code;
  throw new Error(message); // ensure try/catch path handles finalization if added later
}

/* -------------------------------------------------------------------------- */
/* CLI Flags                                                                  */
/* -------------------------------------------------------------------------- */

function parseFlags(argv) {
  return {
    noBuild: argv.includes('--no-build'),
    noInstall: argv.includes('--no-install'),
    verbose: argv.includes('--verbose') || argv.includes('-v'),
    help: argv.includes('--help') || argv.includes('-h')
  };
}

function maybeShowHelp() {
  if (!FLAGS.help) return;
  out(
    `Usage: setup-ai-automatic-review [options]

Options:
  --no-build       Skip build step
  --no-install     Skip npm install/ci
  --verbose, -v    Verbose logging
  --help, -h       Show this help

Environment:
  AI_REVIEW_SETUP_DEBUG=1   Force verbose debug

Typical:
  node scripts/setup-ai-automatic-review.js --verbose
`
  );
  process.exit(0);
}

/* -------------------------------------------------------------------------- */
/* Process Utilities                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Spawn a command (sync) capturing output optionally.
 * @param {string} cmd
 * @param {string[]} args
 * @param {{cwd?:string,capture?:boolean,shell?:boolean}} opts
 * @returns {{status:number,stdout?:string,stderr?:string,error?:Error}}
 */
function run(cmd, args = [], opts = {}) {
  debug(`spawn: ${cmd} ${args.join(' ')} (cwd=${opts.cwd || REPO_ROOT}, shell=${!!opts.shell})`);
  return spawnSync(cmd, args, {
    cwd: opts.cwd || REPO_ROOT,
    stdio: opts.capture ? 'pipe' : 'inherit',
    shell: opts.shell || false,
    encoding: 'utf-8'
  });
}

const NPM_FALLBACKS = Object.freeze([
  (a, cwd) => run('npm', a, { cwd }),                 // normal
  (a, cwd) => run('npm.cmd', a, { cwd }),             // windows direct
  (a, cwd) => run('npm', a, { cwd, shell: true }),    // shell resolution
  (a, cwd) => run('cmd', ['/c', 'npm', ...a], { cwd }),
  (a, cwd) => run('npx.cmd', ['--yes', 'npm', ...a], { cwd })
]);

function runNpm(args, cwd) {
  const first = run('npm', args, { cwd });
  if (!first.error) return first;

  const needFallback = ['ENOENT', 'EINVAL'].includes(first.error?.code);
  if (!IS_WINDOWS || !needFallback) return first;

  out(`npm primary invocation failed (${first.error.code}). Trying fallbacks...`);
  const errors = [];
  for (const attempt of NPM_FALLBACKS.slice(1)) {
    const r = attempt(args, cwd);
    if (r.error) {
      errors.push(r.error.code || r.error.message);
      continue;
    }
    if (r.status === 0) return r;
    errors.push(`exit ${r.status}`);
  }
  fail(`All npm fallbacks failed: ${errors.join(' | ')}. Verify Node installation & PATH.`);
}

/* -------------------------------------------------------------------------- */
/* Steps                                                                      */
/* -------------------------------------------------------------------------- */

function verifyEnvironment() {
  out('Verifying environment...');
  CONFIG.requiredBins.forEach(bin => {
    const which = run(IS_WINDOWS ? 'where' : 'which', [bin], { capture: true });
    if (which.status !== 0) fail(`${bin} not found in PATH`);
  });
  if (!existsSync(resolve(REPO_ROOT, '.git'))) fail('Must run at repository root (missing .git)');
  out('Environment OK.');
}

function updateSubmodules() {
  out('Syncing git submodules (recursive)...');
  let res = run('git', ['submodule', 'update', '--init', '--recursive'], { capture: true });

  if (res.status === 0) {
    debug(res.stdout?.trim());
    out('Submodules updated.');
    return;
  }

  const combined = `${res.stdout || ''}\n${res.stderr || ''}`;
  const sslHit = IS_WINDOWS && CONFIG.sslErrorSnippets.some(s => combined.includes(s));

   if (sslHit) {
    out('Detected Git SSL trust issue; attempting schannel backend (Windows)...');

    // Prefer repo-local config first (scoped), fallback to global only if needed.
    let cfg = run('git', ['config', 'http.sslbackend', 'schannel']);
    if (cfg.status !== 0) {
      out('Local git config write failed, retrying with --global...');
      cfg = run('git', ['config', '--global', 'http.sslbackend', 'schannel']);
    }

    res = run('git', ['submodule', 'update', '--init', '--recursive'], { capture: true });
  }

  if (res.status !== 0) {
    process.stderr.write(combined);
    fail('Submodule update failed. If SSL persists: git config --global http.sslbackend schannel');
  }
}

function ensureSubmoduleExists() {
  if (!existsSync(SUBMODULE_PATH)) fail(`Submodule missing: ${SUBMODULE_PATH}`);
}

function installDependencies() {
  if (FLAGS.noInstall) {
    out('Skipping dependency installation (--no-install).');
    return;
  }
  const hasLock = existsSync(resolve(SUBMODULE_PATH, 'package-lock.json'));
  const args = hasLock ? ['ci', '--legacy-peer-deps'] : ['install', '--legacy-peer-deps'];
  out(`Installing dependencies (npm ${args[0]})...`);
  const res = runNpm(args, SUBMODULE_PATH);
  if (res.status !== 0) fail(`npm ${args[0]} failed (${res.status})`);
  out('Dependencies installed.');
}

function buildSubmodule() {
  if (FLAGS.noBuild) {
    out('Skipping build (--no-build).');
    return;
  }
  out('Building submodule...');
  const res = runNpm(['run', 'build'], SUBMODULE_PATH);
  if (res.status !== 0) fail('Build failed');
  out('Build complete.');
}

/* -------------------------------------------------------------------------- */
/* Orchestrator                                                               */
/* -------------------------------------------------------------------------- */

function main() {
  maybeShowHelp();
  verifyEnvironment();
  updateSubmodules();
  ensureSubmoduleExists();
  installDependencies();
  buildSubmodule();
  out('AI automatic review submodule setup finished successfully.');
}

try {
  main();
} catch {
  // fail() already set exitCode + emitted message
  if (!process.exitCode) process.exitCode = 1;
}
