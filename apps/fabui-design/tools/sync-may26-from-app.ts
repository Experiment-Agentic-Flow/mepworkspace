#!/usr/bin/env tsx
/**
 * Automatically sync MAY26_VISIBLE_FLAGS from a running app's localStorage.
 *
 * Usage:
 *   npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/sync-may26-from-app.ts
 *   npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/sync-may26-from-app.ts --url http://localhost:4201
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

type PresetDefinition = {
  id?: string;
  overrides?: Record<string, unknown>;
};

const PRESET_DEFINITIONS_STORAGE_KEY = 'fabui_feature_visibility_preset_definitions';
const TARGET_PRESET_ID = 'may26-shareout';
const DEFAULT_URL = 'http://localhost:4201';
const SERVICE_FILE = resolve(
  process.cwd(),
  'libs/fabui-design/shared/util/src/lib/services/feature-visibility.service.ts'
);

const URL_ARG_INDEX = process.argv.findIndex((arg) => arg === '--url');
const urlArg = URL_ARG_INDEX >= 0 ? process.argv[URL_ARG_INDEX + 1] : undefined;
const showHelp = process.argv.includes('--help') || process.argv.includes('-h');

if (showHelp) {
  console.log(`Sync MAY26_VISIBLE_FLAGS from app localStorage.

Usage:
  npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/sync-may26-from-app.ts
  npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/sync-may26-from-app.ts -- --url http://localhost:4201
`);
  process.exit(0);
}

function buildVisibleLines(overrides: Record<string, unknown>): string[] {
  const invalid = Object.entries(overrides).filter(([, value]) => value !== true && value !== false);
  if (invalid.length > 0) {
    throw new Error(`Preset overrides include non-boolean values: ${invalid.map(([key]) => key).join(', ')}`);
  }

  return Object.entries(overrides)
    .filter(([, value]) => value === true)
    .map(([key]) => key)
    .sort((a, b) => a.localeCompare(b))
    .map((key) => `  '${key}',`);
}

function rewriteMay26VisibleFlags(source: string, lines: string[]): string {
  const pattern = /const MAY26_VISIBLE_FLAGS = new Set<FeatureFlagKey>\(\[[\s\S]*?\]\);/m;
  const replacement = ['const MAY26_VISIBLE_FLAGS = new Set<FeatureFlagKey>([', ...lines, ']);'].join('\n');
  if (!pattern.test(source)) {
    throw new Error('Could not find MAY26_VISIBLE_FLAGS block in feature-visibility.service.ts');
  }
  return source.replace(pattern, replacement);
}

async function readMay26OverridesFromApp(url: string): Promise<Record<string, unknown>> {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 });

    const rawPresetDefinitions = await page.evaluate(
      (storageKey) => window.localStorage.getItem(storageKey),
      PRESET_DEFINITIONS_STORAGE_KEY
    );
    if (!rawPresetDefinitions) {
      throw new Error(
        `No "${PRESET_DEFINITIONS_STORAGE_KEY}" found in localStorage at ${url}. Save your May26 preset in-app first.`
      );
    }

    const parsed = JSON.parse(rawPresetDefinitions) as unknown;
    if (!Array.isArray(parsed)) {
      throw new Error(`"${PRESET_DEFINITIONS_STORAGE_KEY}" is not an array.`);
    }

    const may26 = (parsed as PresetDefinition[]).find((preset) => preset.id === TARGET_PRESET_ID);
    if (!may26?.overrides || typeof may26.overrides !== 'object') {
      throw new Error(`Preset "${TARGET_PRESET_ID}" not found or missing overrides in localStorage.`);
    }

    return may26.overrides;
  } finally {
    await browser.close();
  }
}

async function main(): Promise<void> {
  const url = urlArg || DEFAULT_URL;
  const overrides = await readMay26OverridesFromApp(url);
  const nextLines = buildVisibleLines(overrides);
  const source = readFileSync(SERVICE_FILE, 'utf8');
  const updated = rewriteMay26VisibleFlags(source, nextLines);
  writeFileSync(SERVICE_FILE, updated, 'utf8');
  console.log(`Synced MAY26_VISIBLE_FLAGS from ${url} with ${nextLines.length} visible flags.`);
}

void main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Failed to sync May26 preset automatically: ${message}`);
  process.exit(1);
});
