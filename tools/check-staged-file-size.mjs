#!/usr/bin/env node
/**
 * Pre-commit guard rail: rejects staged files larger than MAX_BYTES.
 *
 * Wired into lefthook.yml (pre-commit). Reports every offending file and
 * points contributors to Git LFS for legitimate large assets.
 */
import { execFileSync } from 'node:child_process';

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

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

  console.error('\n\u2716 Commit blocked: staged file(s) exceed the 5 MB limit.\n');
  for (const { file, size } of offenders) {
    console.error(`  - ${file} (${formatSize(size)})`);
  }
  console.error('\nUse Git LFS for large assets instead of committing them directly:');
  console.error('  git lfs install');
  console.error('  git lfs track "<pattern>"   e.g. git lfs track "*.psd"');
  console.error('  git add .gitattributes <file>');
  console.error('  git commit\n');
  process.exit(1);
}

main();
