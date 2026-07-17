#!/usr/bin/env tsx
/**
 * Companion HTTP server for one-click feature visibility sync from Settings.
 *
 * Endpoints:
 * - POST /fv/sync-preset
 * - POST /fv/sync-deployment-target
 */

import { createServer, IncomingMessage, ServerResponse } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const PORT = 4250;

const SERVICE_FILE = resolve(
  process.cwd(),
  'libs/fabui-design/shared/util/src/lib/services/feature-visibility.service.ts'
);

interface PresetPayload {
  id: string;
  overrides: Record<string, boolean>;
  label?: string;
  description?: string;
}

interface DeploymentPayload {
  target: 'dev' | 'prod';
  presetId: string;
}

const KNOWN_PRESET_CONSTANTS: Record<string, string> = {
  'internal-all': 'INTERNAL_ALL_VISIBLE_FLAGS',
  'developer-default': 'DEVELOPER_DEFAULT_VISIBLE_FLAGS',
  'may26-shareout': 'MAY26_VISIBLE_FLAGS',
};

function toConstantName(presetId: string): string {
  const known = KNOWN_PRESET_CONSTANTS[presetId];
  if (known) return known;
  const normalized = presetId
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toUpperCase();
  return `${normalized || 'CUSTOM'}_VISIBLE_FLAGS`;
}

function buildVisibleSetLines(overrides: Record<string, boolean>): string[] {
  return Object.entries(overrides)
    .filter(([, value]) => value === true)
    .map(([key]) => key)
    .sort((a, b) => a.localeCompare(b))
    .map((key) => `  '${key}',`);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function rewriteVisibleFlagsConstant(source: string, constantName: string, lines: string[]): string {
  const replacement = [`const ${constantName} = new Set<FeatureFlagKey>([`, ...lines, ']);'].join('\n');
  const escapedName = escapeRegExp(constantName);
  // Remove multi-line array form: const NAME = new Set<FeatureFlagKey>([...]);
  const arrayFormPattern = new RegExp(
    `\\n?const ${escapedName} = new Set<FeatureFlagKey>\\(\\[[\\s\\S]*?\\]\\);\\n?`,
    'g'
  );
  // Remove single-line expression form: const NAME = new Set<FeatureFlagKey>(expr);
  // e.g. FLAG_DEFS.map(...) — the array form regex won't match this
  const singleLinePattern = new RegExp(`\\n?const ${escapedName} = new Set<FeatureFlagKey>\\([^\\n]+\\);\\n?`, 'g');
  let withoutDuplicates = source.replace(arrayFormPattern, '\n');
  withoutDuplicates = withoutDuplicates.replace(singleLinePattern, '\n');
  const insertionPoint = withoutDuplicates.indexOf('const PRESETS: readonly FeatureVisibilityPreset[] = [');
  if (insertionPoint === -1) return source;
  return `${withoutDuplicates.slice(0, insertionPoint)}${replacement}\n\n${withoutDuplicates.slice(insertionPoint)}`;
}

function upsertVisibleFlagsConstant(source: string, constantName: string, lines: string[]): string {
  const updated = rewriteVisibleFlagsConstant(source, constantName, lines);
  if (updated !== source) return updated;

  const insertionPoint = source.indexOf('const PRESETS: readonly FeatureVisibilityPreset[] = [');
  if (insertionPoint === -1) {
    throw new Error('Could not find PRESETS declaration block');
  }
  const declaration = [`const ${constantName} = new Set<FeatureFlagKey>([`, ...lines, ']);', ''].join('\n');
  return `${source.slice(0, insertionPoint)}${declaration}${source.slice(insertionPoint)}`;
}

function escapeSingleQuotedString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function rewritePresetMetadata(source: string, presetId: string, label: string, description: string): string {
  const idLiteral = `id: '${presetId}'`;
  if (!source.includes(idLiteral)) return source;

  const escapedId = escapeRegExp(presetId);
  const escapedLabel = escapeSingleQuotedString(label);
  const escapedDescription = escapeSingleQuotedString(description);

  const labelPattern = new RegExp(`(id: '${escapedId}',\\s*\\n\\s*label: )'(?:\\\\.|[^'\\\\])*'(,)`);
  const descriptionPattern = new RegExp(`(id: '${escapedId}'[\\s\\S]*?\\n\\s*description: )'(?:\\\\.|[^'\\\\])*'(,)`);

  let updated = source;
  if (labelPattern.test(updated)) {
    updated = updated.replace(labelPattern, `$1'${escapedLabel}'$2`);
  }
  if (descriptionPattern.test(updated)) {
    updated = updated.replace(descriptionPattern, `$1'${escapedDescription}'$2`);
  }
  return updated;
}

function upsertPresetDefinition(
  source: string,
  presetId: string,
  constantName: string,
  metadata?: { label?: string; description?: string }
): string {
  const idLiteral = `id: '${presetId}'`;
  if (source.includes(idLiteral)) {
    if (metadata?.label !== undefined && metadata.description !== undefined) {
      return rewritePresetMetadata(source, presetId, metadata.label, metadata.description);
    }
    return source;
  }

  const label = metadata?.label?.trim() || presetId;
  const description = metadata?.description?.trim() || 'Custom synced preset.';

  const presetBlock = [
    '  {',
    `    id: '${presetId}',`,
    `    label: '${escapeSingleQuotedString(label)}',`,
    `    description: '${escapeSingleQuotedString(description)}',`,
    `    overrides: buildPresetFlagsFromVisibleSet(${constantName}),`,
    '  },',
  ].join('\n');

  const listCloseIndex = source.indexOf(
    '\n];',
    source.indexOf('const PRESETS: readonly FeatureVisibilityPreset[] = [')
  );
  if (listCloseIndex === -1) {
    throw new Error('Could not append PRESETS entry');
  }
  return `${source.slice(0, listCloseIndex)}\n${presetBlock}${source.slice(listCloseIndex)}`;
}

function rewriteDeploymentTarget(source: string, target: 'dev' | 'prod', presetId: string): string {
  const constantName = target === 'dev' ? 'DEV_PRESET_ID' : 'PROD_PRESET_ID';
  const pattern = new RegExp(`export const ${constantName}: FeatureVisibilityPresetId = '[^']+';`);
  if (!pattern.test(source)) {
    throw new Error(`Could not find ${constantName} declaration`);
  }
  return source.replace(pattern, `export const ${constantName}: FeatureVisibilityPresetId = '${presetId}';`);
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    req.on('data', (chunk: Uint8Array) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function setCorsHeaders(res: ServerResponse): void {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

async function handleSyncRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
    return;
  }

  try {
    const body = await readBody(req);
    const source = readFileSync(SERVICE_FILE, 'utf8');

    if (req.url === '/fv/sync-preset') {
      const payload = JSON.parse(body) as PresetPayload;
      if (!payload.id || !payload.overrides || typeof payload.overrides !== 'object') {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Missing or invalid preset payload' }));
        return;
      }

      const invalidValues = Object.entries(payload.overrides).filter(([, value]) => value !== true && value !== false);
      if (invalidValues.length > 0) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: `Non-boolean values for: ${invalidValues.map(([k]) => k).join(', ')}` }));
        return;
      }

      const nextLines = buildVisibleSetLines(payload.overrides);
      const constantName = toConstantName(payload.id);
      let updated = upsertVisibleFlagsConstant(source, constantName, nextLines);
      updated = upsertPresetDefinition(updated, payload.id, constantName, {
        label: payload.label,
        description: payload.description,
      });
      writeFileSync(SERVICE_FILE, updated, 'utf8');

      const msg = `Synced preset "${payload.id}" with ${nextLines.length} visible flags`;
      console.log(`[fv-sync] ${msg}`);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, message: msg, visibleCount: nextLines.length }));
      return;
    }

    if (req.url === '/fv/sync-deployment-target') {
      const payload = JSON.parse(body) as DeploymentPayload;
      if (!payload.target || !payload.presetId) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Missing target or presetId' }));
        return;
      }
      const updated = rewriteDeploymentTarget(source, payload.target, payload.presetId);
      writeFileSync(SERVICE_FILE, updated, 'utf8');
      const msg = `Updated ${payload.target.toUpperCase()} deployment to "${payload.presetId}"`;
      console.log(`[fv-sync] ${msg}`);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, message: msg }));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[fv-sync] Error: ${message}`);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: message }));
  }
}

const server = createServer((req, res) => void handleSyncRequest(req, res));

server.listen(PORT, () => {
  console.log(`[fv-sync] Companion server listening on http://localhost:${PORT}`);
  console.log(`[fv-sync] POST http://localhost:${PORT}/fv/sync-preset to sync preset overrides`);
  console.log(
    `[fv-sync] POST http://localhost:${PORT}/fv/sync-deployment-target to sync dev/prod deployment constants`
  );
  console.log(`[fv-sync] Target file: ${SERVICE_FILE}`);
});
