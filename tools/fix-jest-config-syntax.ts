#!/usr/bin/env tsx
import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

// Find all jest.config.ts files that were just updated
function findUpdatedJestConfigs(): string[] {
  try {
    // Use git to find recently modified jest.config.ts files
    const output = execSync('git diff --name-only HEAD', { encoding: 'utf-8' });
    return output.split('\n')
      .filter(file => file.endsWith('jest.config.ts'))
      .filter(file => fs.existsSync(file));
  } catch (e) {
    console.error('Error finding modified files:', e);
    return [];
  }
}

// Fix the syntax error in jest.config.ts files
function fixJestConfigSyntax(filePath: string): boolean {
  const content = fs.readFileSync(filePath, 'utf-8');
  
  // Fix the pattern: export default jestConfigBuilder(...)), { => export default jestConfigBuilder(..., {
  const fixedContent = content.replace(
    /(export default jestConfigBuilder\([^)]+\)),\s*(\{)/,
    '$1, $2'
  );
  
  if (fixedContent !== content) {
    fs.writeFileSync(filePath, fixedContent, 'utf-8');
    console.log(`✅ Fixed ${filePath}`);
    return true;
  }
  
  return false;
}

// Main execution
function main() {
  console.log('🔍 Finding recently modified jest.config.ts files...\n');
  
  const files = findUpdatedJestConfigs();
  
  if (files.length === 0) {
    console.log('No modified jest.config.ts files found.');
    return;
  }
  
  console.log(`Found ${files.length} files to check.\n`);
  
  let fixed = 0;
  
  for (const file of files) {
    if (fixJestConfigSyntax(file)) {
      fixed++;
    }
  }
  
  console.log(`\n✨ Fixed ${fixed} files.`);
}

main();