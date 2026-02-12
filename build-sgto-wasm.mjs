/**
 * Cross-platform build script for SGTO WASM module.
 *
 * Steps:
 * 1. Run cargo tests
 * 2. Build WASM with wasm-pack
 * 3. Clean up generated .gitignore
 * 4. Copy WASM file to assets/estimation
 */

import { execSync } from 'node:child_process';
import { copyFile, unlink } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const wasmDir = resolve('libs/shared/estimating/graphical-takeoff/wasm');
const pkgDir = join(wasmDir, 'pkg');
const assetsDir = resolve('assets/estimation');

/**
 * Execute a shell command in the specified directory.
 * @param {string} command - The command to execute
 * @param {string} cwd - Working directory
 */
function exec(command, cwd) {
  console.log(`\n> ${command}`);
  execSync(command, { cwd, stdio: 'inherit' });
}

async function main() {
  console.log('Building SGTO WASM module...\n');

  // Step 1: Run cargo tests
  console.log('Step 1: Running cargo tests...');
  exec('cargo test', wasmDir);

  // Step 2: Build WASM with wasm-pack
  console.log('\nStep 2: Building WASM with wasm-pack...');
  exec('wasm-pack build --target web', wasmDir);

  // Step 3: Remove pkg/.gitignore (wasm-pack generates this)
  console.log('\nStep 3: Cleaning up pkg/.gitignore...');
  const gitignorePath = join(pkgDir, '.gitignore');
  try {
    await unlink(gitignorePath);
    console.log(`Deleted: ${gitignorePath}`);
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.log('.gitignore not found, skipping deletion');
    } else {
      throw err;
    }
  }

  // Step 4: Copy WASM file to assets/estimation
  console.log('\nStep 4: Copying sgto_bg.wasm to assets/estimation...');
  const srcWasm = join(pkgDir, 'sgto_bg.wasm');
  const destWasm = join(assetsDir, 'sgto_bg.wasm');
  await copyFile(srcWasm, destWasm);
  console.log(`Copied: ${srcWasm} -> ${destWasm}`);

  console.log('\n✅ SGTO WASM build complete!');
}

main().catch((err) => {
  console.error('\n❌ Build failed:', err.message);
  process.exit(1);
});
