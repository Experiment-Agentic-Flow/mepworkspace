/**
 * Demo project constants for testing without Trimble Connect.
 *
 * When the "Corsa Demo Project" is selected in the project dropdown,
 * a bundled .trb model is served from local assets instead of fetching
 * files through the Trimble Connect API. This allows testers who don't
 * have a Connect account (or the same projects) to exercise the viewer,
 * BOM, and other panels.
 */
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { FSObject } from 'trimble-connect-sdk';

/** Sentinel ID used to detect when the demo project is active. */
export const DEMO_PROJECT_ID = '__corsa-demo__';

/** Synthetic ProjectResponse shown in the project selector dropdown. */
export const DEMO_PROJECT: ProjectResponse = {
  id: DEMO_PROJECT_ID,
  name: 'Corsa Demo Project',
  rootId: DEMO_PROJECT_ID,
  description: 'Built-in demo project — no Trimble Connect required',
};

/**
 * Static file list returned when the demo project is selected.
 *
 * The `id` is set to the asset path so the viewer's local-file detection
 * (`modelId` contains `/` or `.`) routes it through a direct XHR fetch
 * instead of the Trimble Connect download flow.
 */
export const DEMO_MODEL_FILES: FSObject[] = [
  {
    id: '/assets/models/demo-model.trb',
    nm: 'Trimble Phase II - HVAC Duct.trb',
    tp: 'FILE',
    sz: 15_132_936,
    pid: DEMO_PROJECT_ID,
  },
  {
    id: '/assets/models/demo-architecture.trb',
    nm: 'Architecture WCO Phase II.trb',
    tp: 'FILE',
    sz: 18_653_984,
    pid: DEMO_PROJECT_ID,
  },
  {
    id: '/assets/models/demo-dw.trb',
    nm: 'DW.trb',
    tp: 'FILE',
    sz: 14_537_520,
    pid: DEMO_PROJECT_ID,
  },
];

// ============================================
// Per-model viewer config (opacity, selectability)
// ============================================

/** Optional viewer-level overrides applied after a demo model loads. */
export interface DemoModelConfig {
  /** Opacity value passed to `model.setTransparency()`. 1.0 = fully opaque, 0.0 = fully transparent. */
  opacity?: number;
  /** When false the model's entities are excluded from selection events. Default true. */
  selectable?: boolean;
}

/**
 * Viewer config keyed by demo file ID (must match the `id` in DEMO_MODEL_FILES).
 * Models not listed here use default behaviour (fully opaque, selectable).
 */
export const DEMO_MODEL_CONFIG: Record<string, DemoModelConfig> = {
  '/assets/models/demo-architecture.trb': {
    opacity: 0.15,
    selectable: false,
  },
};

/** Return the viewer config for a demo model, or undefined if none. */
export function getDemoModelConfig(fileId: string): DemoModelConfig | undefined {
  return DEMO_MODEL_CONFIG[fileId];
}

/** Check whether a project ID refers to the built-in demo project. */
export function isDemoProject(projectId: string): boolean {
  return projectId === DEMO_PROJECT_ID;
}

/** Check whether a file ID refers to a demo asset (local asset path). */
export function isDemoFile(fileId: string): boolean {
  return fileId.startsWith('/assets/') || fileId.startsWith('assets/');
}
