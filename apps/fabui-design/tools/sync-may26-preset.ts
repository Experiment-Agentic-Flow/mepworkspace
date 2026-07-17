#!/usr/bin/env tsx
/**
 * Sync a preset JSON payload into MAY26_VISIBLE_FLAGS in source code.
 *
 * Usage:
 *   npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/sync-may26-preset.ts --file /path/to/preset.json
 *   cat /path/to/preset.json | npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/sync-may26-preset.ts
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

type FlagMap = Record<string, unknown>;

const SERVICE_FILE = resolve(
  process.cwd(),
  'libs/fabui-design/shared/util/src/lib/services/feature-visibility.service.ts'
);

const FILE_ARG_INDEX = process.argv.findIndex((arg) => arg === '--file');
const fileArg = FILE_ARG_INDEX >= 0 ? process.argv[FILE_ARG_INDEX + 1] : undefined;
const showHelp = process.argv.includes('--help') || process.argv.includes('-h');

if (showHelp) {
  console.log(`Sync local preset JSON into MAY26_VISIBLE_FLAGS.

Usage:
  npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/sync-may26-preset.ts --file /path/to/preset.json
  cat /path/to/preset.json | npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/sync-may26-preset.ts
`);
  process.exit(0);
}

function readInputJson(): string {
  if (fileArg) {
    return readFileSync(resolve(process.cwd(), fileArg), 'utf8');
  }

  if (process.stdin.isTTY) {
    throw new Error('No input provided. Use --file <path> or pipe JSON via stdin.');
  }

  return readFileSync(0, 'utf8');
}

function parseFlagMap(raw: string): FlagMap {
  const parsed = JSON.parse(raw) as unknown;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Preset payload must be a JSON object: { "flagKey": true/false, ... }');
  }
  return parsed as FlagMap;
}

function buildVisibleSetLines(flags: FlagMap): string[] {
  const invalidTypes = Object.entries(flags).filter(([, value]) => value !== true && value !== false);
  if (invalidTypes.length > 0) {
    throw new Error(
      `Invalid values for keys: ${invalidTypes.map(([key]) => key).join(', ')}. Only true/false are allowed.`
    );
  }

  const visible = Object.entries(flags)
    .filter(([, value]) => value === true)
    .map(([key]) => key)
    .sort((a, b) => a.localeCompare(b));

  return visible.map((key) => `  '${key}',`);
}

function updateMay26SetInSource(source: string, lines: string[]): string {
  const pattern = /const MAY26_VISIBLE_FLAGS = new Set<FeatureFlagKey>\(\[[\s\S]*?\]\);/m;
  const replacement = ['const MAY26_VISIBLE_FLAGS = new Set<FeatureFlagKey>([', ...lines, ']);'].join('\n');

  if (!pattern.test(source)) {
    throw new Error('Could not find MAY26_VISIBLE_FLAGS block in feature-visibility.service.ts');
  }

  return source.replace(pattern, replacement);
}

const inputJson = readInputJson();
const flagMap = parseFlagMap(inputJson);
const nextLines = buildVisibleSetLines(flagMap);
const serviceSource = readFileSync(SERVICE_FILE, 'utf8');
const updated = updateMay26SetInSource(serviceSource, nextLines);
writeFileSync(SERVICE_FILE, updated, 'utf8');

console.log(`Updated MAY26_VISIBLE_FLAGS with ${nextLines.length} visible flags.`);
