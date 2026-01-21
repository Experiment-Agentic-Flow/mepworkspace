#!/usr/bin/env ts-node

/**
 * Script to add provideZoneChangeDetection() to component spec files
 * Usage: ts-node add-zone-change-detection.ts <folder>
 */

import * as fs from 'fs';
import * as path from 'path';

interface UpdateStats {
  total: number;
  updated: number;
  skippedNotComponent: number;
  skippedAlreadyHas: number;
  failed: number;
}

/**
 * Recursively find all .spec.ts files in a directory
 */
function findSpecFiles(dir: string): string[] {
  const files: string[] = [];
  
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      
      // Skip node_modules and other common directories
      if (entry.isDirectory() && !['node_modules', 'dist', '.angular', 'coverage'].includes(entry.name)) {
        files.push(...findSpecFiles(fullPath));
      } else if (entry.isFile() && entry.name.endsWith('.spec.ts')) {
        files.push(fullPath);
      }
    }
  } catch (error) {
    console.error(`Error reading directory ${dir}:`, error);
  }
  
  return files;
}

/**
 * Check if the spec file is testing a component
 */
function isComponentSpec(content: string): boolean {
  return content.includes('ComponentFixture') || 
         content.includes('TestBed.createComponent');
}

/**
 * Check if the file already has provideZoneChangeDetection
 */
function hasProvideZoneChangeDetection(content: string): boolean {
  return content.includes('provideZoneChangeDetection');
}

/**
 * Add import for provideZoneChangeDetection if not present
 */
function addImport(content: string): string {
  if (content.includes('provideZoneChangeDetection')) {
    return content;
  }
  
  // Check if there's already an @angular/core import
  const coreImportRegex = /import\s*{\s*([^}]+)\s*}\s*from\s*['"]@angular\/core['"]\s*;?/;
  const match = content.match(coreImportRegex);
  
  if (match) {
    // Add to existing import
    const existingImports = match[1];
    const newImports = existingImports.trim() + ', provideZoneChangeDetection';
    return content.replace(
      coreImportRegex,
      `import { ${newImports} } from '@angular/core';`
    );
  } else {
    // Add new import after the first import statement
    const firstImportMatch = content.match(/^import\s+.*?;?\s*$/m);
    if (firstImportMatch && firstImportMatch.index !== undefined) {
      const insertPosition = firstImportMatch.index + firstImportMatch[0].length;
      return (
        content.slice(0, insertPosition) +
        "\nimport { provideZoneChangeDetection } from '@angular/core';" +
        content.slice(insertPosition)
      );
    } else {
      // No imports found, add at the beginning
      return "import { provideZoneChangeDetection } from '@angular/core';\n\n" + content;
    }
  }
}

/**
 * Add provideZoneChangeDetection to the providers array
 */
function addToProviders(content: string): string {
  // Find TestBed.configureTestingModule and locate the providers array
  // Use a more robust approach that handles nested brackets properly
  const testBedStart = content.indexOf('TestBed.configureTestingModule');
  if (testBedStart === -1) {
    return content;
  }
  
  // Find the providers array by searching for "providers:"
  const providersMatch = content.substring(testBedStart).match(/providers\s*:\s*\[/);
  if (!providersMatch) {
    // No providers array - need to add one (handled later)
    return addProvidersArray(content);
  }
  
  const providersStart = testBedStart + providersMatch.index! + providersMatch[0].length;
  
  // Find the matching closing bracket for the providers array
  let bracketCount = 1;
  let currentPos = providersStart;
  let inString = false;
  let stringChar = '';
  
  while (currentPos < content.length && bracketCount > 0) {
    const char = content[currentPos];
    const prevChar = currentPos > 0 ? content[currentPos - 1] : '';
    
    // Handle string literals
    if ((char === '"' || char === "'" || char === '`') && prevChar !== '\\') {
      if (!inString) {
        inString = true;
        stringChar = char;
      } else if (char === stringChar) {
        inString = false;
      }
    }
    
    if (!inString) {
      if (char === '[' || char === '(') {
        bracketCount++;
      } else if (char === ']' || char === ')') {
        bracketCount--;
        if (bracketCount === 0 && char === ']') {
          // Found the closing bracket for providers array
          const providersContent = content.substring(providersStart, currentPos);
          
          if (providersContent.trim() === '') {
            // Empty array
            const newContent = content.substring(0, providersStart) + 
              '\n        provideZoneChangeDetection()\n      ' +
              content.substring(currentPos);
            return newContent;
          } else {
            // Has existing providers
            const trimmedContent = providersContent.trimEnd();
            const hasTrailingComma = trimmedContent.endsWith(',');
            const cleanContent = hasTrailingComma ? trimmedContent : trimmedContent + ',';
            
            const newContent = content.substring(0, providersStart) +
              cleanContent + '\n        provideZoneChangeDetection()\n      ' +
              content.substring(currentPos);
            return newContent;
          }
        }
      }
    }
    currentPos++;
  }
  
  return content;
}

/**
 * Add a providers array if one doesn't exist
 */
function addProvidersArray(content: string): string {
  // No providers array - need to add one
  // We need to find the TestBed.configureTestingModule and add providers to its config object
  // This requires careful bracket matching to avoid adding to nested objects
  
  const testBedStart = content.indexOf('TestBed.configureTestingModule');
  if (testBedStart === -1) {
    return content;
  }
  
  // Find the opening brace of configureTestingModule
  const openBraceIndex = content.indexOf('{', testBedStart);
  if (openBraceIndex === -1) {
    return content;
  }
  
  // Find the matching closing brace by counting brackets
  let braceCount = 1;
  let closeBraceIndex = openBraceIndex + 1;
  
  while (closeBraceIndex < content.length && braceCount > 0) {
    const char = content[closeBraceIndex];
    if (char === '{') {
      braceCount++;
    } else if (char === '}') {
      braceCount--;
      if (braceCount === 0) {
        break;
      }
    }
    closeBraceIndex++;
  }
  
  if (braceCount !== 0) {
    // Couldn't find matching brace
    return content;
  }
  
  // Extract the config content between the braces
  const configContent = content.substring(openBraceIndex + 1, closeBraceIndex);
  const trimmedConfig = configContent.trim();
  
  // Detect indentation from the first property in the config
  let baseIndent = '      '; // default 6 spaces
  const firstPropertyMatch = configContent.match(/\n(\s+)\w+\s*:/);
  if (firstPropertyMatch) {
    baseIndent = firstPropertyMatch[1];
  }
  
  if (trimmedConfig === '') {
    // Empty config object
    const before = content.substring(0, openBraceIndex + 1);
    const after = content.substring(closeBraceIndex);
    return before + `\n${baseIndent}providers: [\n${baseIndent}  provideZoneChangeDetection()\n${baseIndent}]\n${baseIndent.substring(2)}` + after;
  }
  
  // Check if the config ends with a comma or needs one
  const needsComma = !trimmedConfig.endsWith(',');
  
  // Find where to insert the comma - we want to add it at the end of content, before any trailing whitespace
  let insertPosition = closeBraceIndex;
  
  // Walk backwards to find the last non-whitespace character
  let lastContentPos = closeBraceIndex - 1;
  while (lastContentPos > openBraceIndex && /\s/.test(content[lastContentPos])) {
    lastContentPos--;
  }
  
  // Detect the indentation of the closing brace
  const closeBraceLineMatch = content.substring(0, closeBraceIndex).match(/\n(\s*)$/);
  const closeBraceIndent = closeBraceLineMatch ? closeBraceLineMatch[1] : baseIndent.substring(2);
  
  // Split into before comma, comma+providers, after
  const beforeComma = content.substring(0, lastContentPos + 1);
  const whitespaceAfter = content.substring(lastContentPos + 1, closeBraceIndex);
  const after = content.substring(closeBraceIndex);
  
  const providersText = (needsComma ? ',' : '') + `\n${baseIndent}providers: [\n${baseIndent}  provideZoneChangeDetection()\n${baseIndent}]\n${closeBraceIndent}`;
  
  return beforeComma + providersText + after;
}

/**
 * Main function to add provideZoneChangeDetection to a file
 */
function addProvideZoneChangeDetection(content: string): string {
  // Check if there's a providers array
  const hasProvidersMatch = /TestBed\.configureTestingModule\s*\(\s*{[^]*?providers\s*:\s*\[/.test(content);
  
  if (hasProvidersMatch) {
    return addToProviders(content);
  } else {
    return addProvidersArray(content);
  }
}

/**
 * Process a single spec file
 */
function processFile(filePath: string, stats: UpdateStats): boolean {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    
    if (!isComponentSpec(content)) {
      stats.skippedNotComponent++;
      return false;
    }
    
    if (hasProvideZoneChangeDetection(content)) {
      stats.skippedAlreadyHas++;
      return false;
    }
    
    // Add import
    let modifiedContent = addImport(content);
    
    // Add to providers
    modifiedContent = addProvideZoneChangeDetection(modifiedContent);
    
    if (modifiedContent !== content) {
      fs.writeFileSync(filePath, modifiedContent, 'utf8');
      console.log(`✓ Updated: ${filePath}`);
      stats.updated++;
      return true;
    }
    
    return false;
  } catch (error) {
    console.error(`✗ Error processing ${filePath}:`, error);
    stats.failed++;
    return false;
  }
}

/**
 * Main function
 */
function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.error('Usage: ts-node add-zone-change-detection.ts <folder>');
    console.error('Example: ts-node add-zone-change-detection.ts libs/ecui/shared');
    process.exit(1);
  }
  
  const folder = args[0];
  
  if (!fs.existsSync(folder)) {
    console.error(`Folder not found: ${folder}`);
    process.exit(1);
  }
  
  if (!fs.statSync(folder).isDirectory()) {
    console.error(`Not a directory: ${folder}`);
    process.exit(1);
  }
  
  console.log(`\n🔍 Scanning for .spec.ts files in: ${folder}\n`);
  
  const specFiles = findSpecFiles(folder);
  console.log(`Found ${specFiles.length} spec files\n`);
  
  const stats: UpdateStats = {
    total: specFiles.length,
    updated: 0,
    skippedNotComponent: 0,
    skippedAlreadyHas: 0,
    failed: 0
  };
  
  for (const file of specFiles) {
    processFile(file, stats);
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('Summary:');
  console.log('='.repeat(60));
  console.log(`Total spec files found:       ${stats.total}`);
  console.log(`Updated:                      ${stats.updated}`);
  console.log(`Skipped (not component):      ${stats.skippedNotComponent}`);
  console.log(`Skipped (already has):        ${stats.skippedAlreadyHas}`);
  console.log(`Failed:                       ${stats.failed}`);
  console.log('='.repeat(60) + '\n');
}

main();
