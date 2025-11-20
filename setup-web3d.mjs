#!/usr/bin/env node

/**
 * Setup script for Web3D assets
 * Copies Web3D runtime assets to Angular public assets folder
 */

import { copyFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const sourceBase = join(__dirname, 'node_modules', '@technology');
const targetBase = join(__dirname, 'apps', 'fabui', 'public', 'assets', 'web3d');

console.log('📦 Setting up Web3D assets...\n');

// Ensure target directory exists
if (!existsSync(targetBase)) {
  mkdirSync(targetBase, { recursive: true });
  console.log('✅ Created target directory:', targetBase);
}

/**
 * Recursively copy directory
 */
function copyDir(src, dest) {
  if (!existsSync(src)) {
    console.warn(`⚠️  Source directory not found: ${src}`);
    return;
  }

  mkdirSync(dest, { recursive: true });

  const entries = readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = join(src, entry.name);
    const destPath = join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}

// Copy Web3D core assets
const web3dSource = join(sourceBase, 'web3d', 'dist');
if (existsSync(web3dSource)) {
  console.log('📂 Copying Web3D core assets...');
  copyDir(web3dSource, targetBase);
  console.log('✅ Web3D core assets copied\n');
} else {
  console.warn('⚠️  Web3D core not found at:', web3dSource, '\n');
}

// Copy Web3D images (to both locations for compatibility)
const imagesSource = join(sourceBase, 'web3d', 'images');
const imagesTarget = join(targetBase, 'images');
const legacyImagesTarget = join(__dirname, 'apps', 'fabui', 'public', 'assets', 'web3dimages');

if (existsSync(imagesSource)) {
  console.log('📂 Copying Web3D images...');
  copyDir(imagesSource, imagesTarget);
  console.log('✅ Web3D images copied to /assets/web3d/images/');
  
  // Also copy to legacy location for viewer compatibility
  copyDir(imagesSource, legacyImagesTarget);
  console.log('✅ Web3D images copied to /assets/web3dimages/ (legacy path)\n');
} else {
  console.warn('⚠️  Web3D images not found at:', imagesSource, '\n');
}

// Copy plugin workers - must match the path structure expected by viewer-factory.ts
// TrimBIM expects: ${web3DPath}/web3d-plugin-trimbim/dist/workers/
const plugins = [
  'web3d-plugin-trimbim',
  'web3d-plugin-threejs',
  'web3d-plugin-planar'
];

console.log('📂 Copying plugin dist folders...');
for (const pluginName of plugins) {
  const pluginDist = join(sourceBase, pluginName, 'dist');
  const pluginTarget = join(targetBase, pluginName, 'dist');

  if (existsSync(pluginDist)) {
    copyDir(pluginDist, pluginTarget);
    console.log(`✅ ${pluginName}/dist copied`);
  } else {
    console.log(`ℹ️  ${pluginName}/dist not found (may not be needed)`);
  }
}

console.log('\n🎉 Web3D assets setup complete!');
console.log('📁 Assets available at:', targetBase);
console.log('\n💡 Usage in component: web3d-path="/assets/web3d"\n');

