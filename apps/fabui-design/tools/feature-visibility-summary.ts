#!/usr/bin/env tsx
/**
 * Generates a markdown summary of the current deployment preset configuration.
 * Paste the output into a PR description so Adrian knows what's visible/hidden
 * on external (stg/prod) deployments.
 *
 * Usage:
 *   npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/feature-visibility-summary.ts
 *   npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/feature-visibility-summary.ts may26-shareout
 *   npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/feature-visibility-summary.ts --all
 */

import {
  DEV_PRESET_ID,
  PROD_PRESET_ID,
  FLAG_DEFS,
  generatePresetSummary,
  FeatureVisibilityPresetId,
} from '../../../libs/fabui-design/shared/util/src/lib/services/feature-visibility.service';

const KNOWN_PRESETS: FeatureVisibilityPresetId[] = ['internal-all', 'may26-shareout', 'developer-default'];

const arg = process.argv[2];

if (arg === '--all') {
  for (const id of KNOWN_PRESETS) {
    console.log(generatePresetSummary(id));
    console.log('\n---\n');
  }
} else {
  const presetId = (arg as FeatureVisibilityPresetId) || PROD_PRESET_ID;
  console.log(`Active DEV_PRESET_ID: \`${DEV_PRESET_ID}\``);
  console.log(`Active PROD_PRESET_ID: \`${PROD_PRESET_ID}\`\n`);
  console.log(generatePresetSummary(presetId));
  console.log(`\n> Total flags in registry: ${FLAG_DEFS.length}`);
}
