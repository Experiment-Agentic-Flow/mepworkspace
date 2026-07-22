#!/usr/bin/env node
/**
 * Pre-commit guard rail: rejects staged files larger than MAX_BYTES.
 *
 * Wired into lefthook.yml (pre-commit). Reports every offending file and
 * points contributors to Git LFS for legitimate large assets.
 */
import { execFileSync } from 'node:child_process';

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const useColors = process.stderr.isTTY;
const colors = {
  reset: useColors ? '\u001b[0m' : '',
  red: useColors ? '\u001b[31m' : '',
  yellow: useColors ? '\u001b[33m' : '',
  cyan: useColors ? '\u001b[36m' : '',
};

function getStagedFiles() {
  const output = execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'], {
    encoding: 'utf8',
  });
  return output.split('\0').filter(Boolean);
}

function getStagedFileSize(file) {
  try {
    const output = execFileSync('git', ['cat-file', '-s', `:0:${file}`], { encoding: 'utf8' });
    return parseInt(output.trim(), 10);
  } catch {
    // File may have been deleted/renamed away between listing and sizing; ignore.
    return 0;
  }
}

function formatSize(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function main() {
  const offenders = getStagedFiles()
    .map((file) => ({ file, size: getStagedFileSize(file) }))
    .filter(({ size }) => size > MAX_BYTES);

  if (offenders.length === 0) {
    process.exit(0);
  }

  const offenderSummary = offenders
    .map(({ file, size }) => `${colors.yellow}${file} (${formatSize(size)})${colors.reset}`)
    .join('; ');
  console.error(
    `\n${colors.red}\u2716 ${offenderSummary} - commit blocked: staged file(s) exceed the 5 MB limit.${colors.reset}\n`
  );
  console.error('\nUse Git LFS for large assets instead of committing them directly:');
  console.error(`  ${colors.cyan}git lfs install${colors.reset}`);
  console.error(`  ${colors.cyan}git lfs track "<pattern>"   e.g. git lfs track "*.psd"${colors.reset}`);
  console.error(`  ${colors.cyan}git add .gitattributes <file>${colors.reset}`);
  console.error(`  ${colors.cyan}git commit${colors.reset}\n`);
  process.exit(1);
}

main();
