#!/usr/bin/env node

/**
 * FABUI-Specific: Corsa Feature Flags Validation Script
 * 
 * This script validates that all Corsa (FABUI) feature flags are set to false.
 * It only checks flags that start with "Corsa_" prefix.
 * 
 * Usage:
 *   node apps/fabui-design/scripts/validate-corsa-flags.js
 * 
 * Exit codes:
 *   0 - All Corsa flags are false (success)
 *   1 - One or more Corsa flags are true (failure)
 */

const fs = require('fs');
const path = require('path');

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m',
};

const FEATURE_FLAGS_PATH = path.join(
  __dirname,
  '..',
  '..',
  '..',
  'libs',
  'shared',
  'feature-flags',
  'model',
  'src',
  'lib',
  'models',
  'feature-flags.model.ts'
);

function parseFeatureFlags() {
  if (!fs.existsSync(FEATURE_FLAGS_PATH)) {
    console.error(`${colors.red}${colors.bold}ERROR:${colors.reset} Feature flags file not found`);
    process.exit(1);
  }

  const content = fs.readFileSync(FEATURE_FLAGS_PATH, 'utf-8');
  const initialDataMatch = content.match(/export const initialFeatureData[^=]*=\s*\{([^}]+(?:\}[^}]*)*)\};/s);
  
  if (!initialDataMatch) {
    console.error(`${colors.red}${colors.bold}ERROR:${colors.reset} Could not find initialFeatureData`);
    process.exit(1);
  }

  const objectContent = initialDataMatch[1];
  const flagRegex = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(true|false)\s*,?\s*(?:\/\/.*)?$/gm;
  const flags = [];
  let match;

  while ((match = flagRegex.exec(objectContent)) !== null) {
    const flagName = match[1];
    const flagValue = match[2] === 'true';
    
    // Only include Corsa flags
    if (flagName.startsWith('Corsa_')) {
      flags.push({ name: flagName, value: flagValue });
    }
  }

  return flags;
}

function validateFlags(flags) {
  const trueFlags = flags.filter(flag => flag.value === true);
  
  console.log(`${colors.cyan}${colors.bold}FABUI: Corsa Feature Flags Validation${colors.reset}`);
  console.log('━'.repeat(60));
  console.log();

  if (trueFlags.length === 0) {
    console.log(`${colors.green}${colors.bold}✅ SUCCESS${colors.reset}`);
    console.log(`All ${flags.length} Corsa feature flags are set to ${colors.green}false${colors.reset}`);
    console.log();
    return true;
  }

  console.log(`${colors.red}${colors.bold}❌ VALIDATION FAILED${colors.reset}`);
  console.log();
  console.log(`Found ${colors.red}${trueFlags.length}${colors.reset} Corsa flag(s) set to TRUE:`);
  console.log();
  
  trueFlags.forEach((flag, index) => {
    console.log(`  ${index + 1}. ${colors.yellow}${flag.name}${colors.reset}`);
  });

  console.log();
  console.log(`${colors.bold}TO FIX:${colors.reset}`);
  console.log(`  1. Open: ${colors.cyan}libs/shared/feature-flags/model/src/lib/models/feature-flags.model.ts${colors.reset}`);
  console.log('  2. Find the Corsa flags in initialFeatureData');
  console.log('  3. Set all flags listed above to false');
  console.log('  4. Enable features via Statsig for testing/production');
  console.log();

  return false;
}

function main() {
  try {
    console.log();
    const flags = parseFeatureFlags();
    
    if (flags.length === 0) {
      console.log(`${colors.yellow}⚠️  No Corsa flags found${colors.reset}`);
      process.exit(0);
    }
    
    const isValid = validateFlags(flags);
    process.exit(isValid ? 0 : 1);
  } catch (error) {
    console.error(`${colors.red}${colors.bold}ERROR:${colors.reset} ${error.message}`);
    process.exit(1);
  }
}

main();

