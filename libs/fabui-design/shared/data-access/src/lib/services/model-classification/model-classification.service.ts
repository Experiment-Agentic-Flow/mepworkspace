import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import type { FSObject } from 'trimble-connect-sdk';
import { DEFAULT_REFERENCE_MODEL_OPACITY, ModelClassificationType } from './model-classification.models';
// eslint-disable-next-line @nx/enforce-module-boundaries -- prototype TC IDs must track app environment replacements
import { environment } from 'apps/fabui-design/src/environments/environment';

/** Session overrides keyed by `${projectId}:${modelId}`. */
type OverrideKey = string;

function overrideKey(projectId: string, modelId: string): OverrideKey {
  return `${projectId}:${modelId}`;
}

/**
 * TC project IDs whose models are pre-classified via filename heuristics
 * so Corsa / Reference / Other sections are pre-populated for testing.
 * All other projects default every model to `'new'` (triage flow).
 *
 * Built dynamically from `protoTcProjectMap` so company-specific project
 * variants (e.g. "Downtown Office Complex (Braconier)") are included
 * without hardcoding each production TC project ID.
 */

const DEMO_PROJECTS_WITH_HEURISTICS = new Set([
  'yo3lngPShY4', // Downtown Office Complex (staging fallback)
  'fw1diuMv6YY', // University Science Building (staging fallback)
  ...Object.values(environment.protoTcProjectMap ?? {}).map((e) => e.projectId),
]);

/**
 * Filename-based classification heuristic.
 *
 * Used only for demo projects listed in `DEMO_PROJECTS_WITH_HEURISTICS`
 * to pre-populate sections for testing.
 */
export function classifyByFileName(fileName: string): ModelClassificationType {
  const lower = (fileName || '').toLowerCase();

  if (lower.includes('westminster') || lower.includes('wesminster')) {
    return 'corsa';
  }

  const looksLikeArchitectureModel =
    lower.includes('architecture') || lower.includes('architectural');
  if (looksLikeArchitectureModel && (lower.includes('.rvt') || lower.includes('.trb'))) {
    return 'reference';
  }

  if (lower.includes('coordination')) {
    return 'new';
  }

  return 'other';
}

/**
 * Default classification when no session override exists.
 *
 * Demo projects (Downtown Office Complex) use filename heuristics;
 * all other projects return `'new'` so models land in the triage
 * section behind the "Fetch New Models" scan gate.
 */
export function defaultClassificationFromFileName(fileName: string, projectId?: string | null): ModelClassificationType {
  if (projectId && DEMO_PROJECTS_WITH_HEURISTICS.has(projectId)) {
    return classifyByFileName(fileName);
  }
  return 'new';
}

/**
 * Filename-based **suggestion** shown in the triage UI
 * ("Suggested: Fab", "Suggested: Reference", etc.).
 */
export function suggestClassificationFromFileName(fileName: string): ModelClassificationType {
  return classifyByFileName(fileName);
}

/**
 * Session-based model classification for the viewer models panel (Corsa / Reference / Other).
 * Team persistence will replace in-app overrides later.
 *
 * Models that have never been explicitly reviewed by the user in this session
 * are treated as `'new'` and shown in a triage section so the user can decide
 * where they belong.
 */
@Injectable({ providedIn: 'root' })
export class ModelClassificationService {
  private readonly projectId = signal<string | null>(null);
  private readonly overrides = new Map<OverrideKey, ModelClassificationType>();
  /** Models hidden via "Remove from project" for the current session. */
  private readonly removedModelIds = new Map<string, Set<string>>();

  /** Bump when overrides/removals change so UIs can refresh. */
  readonly stateVersion = signal(0);

  /** Notify viewer to re-apply iframe / selection rules after reclassification. */
  readonly visualRefreshRequested = new Subject<{ modelId: string; fileName?: string }>();

  /** Dynamic opacity for reference models (0–1). Adjustable via the appearance panel. */
  readonly referenceOpacity = signal(DEFAULT_REFERENCE_MODEL_OPACITY);

  /** Emitted when the user changes the reference opacity slider. */
  readonly referenceOpacityChanged = new Subject<number>();

  setProjectId(id: string | null): void {
    this.projectId.set(id);
  }

  getProjectId(): string | null {
    return this.projectId();
  }

  /**
   * True when the user has explicitly classified (or removed) this model
   * during the current session. Un-reviewed models show as `'new'`.
   */
  isReviewed(projectId: string | null, modelId: string): boolean {
    if (!projectId) return false;
    if (this.removedModelIds.get(projectId)?.has(modelId)) return true;
    return this.overrides.has(overrideKey(projectId, modelId));
  }

  /**
   * Classification that drives panel grouping AND 3D behaviour.
   *
   * - If the user has explicitly classified the model → returns that.
   * - Otherwise → filename heuristic (which may return `'new'` for
   *   ambiguous files that need triage).
   */
  getEffectiveClassification(projectId: string | null, modelId: string, fileName: string): ModelClassificationType {
    if (!projectId) {
      return defaultClassificationFromFileName(fileName, projectId);
    }
    const removed = this.removedModelIds.get(projectId);
    if (removed?.has(modelId)) {
      return 'other';
    }
    const o = this.overrides.get(overrideKey(projectId, modelId));
    if (o !== undefined) {
      return o;
    }
    return defaultClassificationFromFileName(fileName, projectId);
  }

  /**
   * Classification used by the 3D viewer for opacity / selectability.
   * Same as `getEffectiveClassification` except `'new'` is treated as
   * `'other'` so the model can still be loaded at full opacity.
   */
  getViewerClassification(projectId: string | null, modelId: string, fileName: string): ModelClassificationType {
    const t = this.getEffectiveClassification(projectId, modelId, fileName);
    return t === 'new' ? 'other' : t;
  }

  /** Filename-based suggestion shown in the triage UI. */
  getSuggestedClassification(fileName: string): ModelClassificationType {
    return suggestClassificationFromFileName(fileName);
  }

  classify(projectId: string, modelId: string, type: ModelClassificationType, fileName?: string): void {
    this.overrides.set(overrideKey(projectId, modelId), type);
    const removed = this.removedModelIds.get(projectId);
    removed?.delete(modelId);
    this.bumpState();
    this.visualRefreshRequested.next({ modelId, fileName });
  }

  removeFromProject(projectId: string, modelId: string): void {
    let set = this.removedModelIds.get(projectId);
    if (!set) {
      set = new Set<string>();
      this.removedModelIds.set(projectId, set);
    }
    set.add(modelId);
    this.overrides.delete(overrideKey(projectId, modelId));
    this.bumpState();
    this.visualRefreshRequested.next({ modelId });
  }

  isModelRemoved(projectId: string | null, modelId: string): boolean {
    if (!projectId) return false;
    return this.removedModelIds.get(projectId)?.has(modelId) ?? false;
  }

  /** Files visible in the panel (excludes session-removed). */
  filterProjectFiles(projectId: string | null, files: FSObject[]): FSObject[] {
    if (!projectId) return files;
    const removed = this.removedModelIds.get(projectId);
    if (!removed?.size) return files;
    return files.filter((f) => !removed.has(f.id));
  }

  partitionForModelsTab(
    projectId: string | null,
    files: FSObject[],
  ): { newSection: FSObject[]; corsaSection: FSObject[]; otherSection: FSObject[] } {
    const newSection: FSObject[] = [];
    const corsaSection: FSObject[] = [];
    const otherSection: FSObject[] = [];
    for (const f of files) {
      const t = this.getEffectiveClassification(projectId, f.id, f.nm || '');
      if (t === 'new') {
        newSection.push(f);
      } else if (t === 'corsa' || t === 'reference') {
        corsaSection.push(f);
      } else {
        otherSection.push(f);
      }
    }
    return { newSection, corsaSection, otherSection };
  }

  /**
   * True when at least one **visible** loaded model is classified as **Corsa**.
   * Used to gate fabrication BOM and create flows (assemblies / work packages).
   * Reference and Other models do not qualify.
   */
  hasVisibleFabricationCorsaModel(
    projectId: string | null,
    visibility: ReadonlyMap<string, boolean> | Map<string, boolean>,
    files: { id: string; nm?: string }[],
  ): boolean {
    if (!projectId) return false;
    for (const [modelId, visible] of visibility) {
      if (!visible) continue;
      const file = files.find((f) => f.id === modelId);
      const name = file?.nm ?? '';
      if (this.getEffectiveClassification(projectId, modelId, name) === 'corsa') {
        return true;
      }
    }
    return false;
  }

  /**
   * True when any **currently loaded** model is classified as Corsa fabrication.
   * Used when the model panel visibility map is unavailable (e.g. resizable BOM wrapper)
   * or for legacy detached `/bom-detached` URLs without `fabricationBom=` from the opener.
   */
  hasLoadedFabricationCorsaModel(
    projectId: string | null,
    loadedModels: { modelId: string; modelName?: string }[],
    files: { id: string; nm?: string }[],
  ): boolean {
    if (!projectId) return false;
    for (const m of loadedModels) {
      const file = files.find((f) => f.id === m.modelId);
      const name = file?.nm ?? m.modelName ?? '';
      if (this.getEffectiveClassification(projectId, m.modelId, name) === 'corsa') {
        return true;
      }
    }
    return false;
  }

  /** True if this loaded model should load Westminster BOM asset when present. */
  isWestminsterCorsaModel(projectId: string | null, modelId: string, fileName: string): boolean {
    return this.getViewerClassification(projectId, modelId, fileName) === 'corsa' && this.isWestminsterName(fileName);
  }

  /** Update the reference model opacity (0–1) and notify the viewer to re-apply visuals. */
  setReferenceOpacity(opacity: number): void {
    const clamped = Math.max(0, Math.min(1, opacity));
    if (clamped === this.referenceOpacity()) return;
    this.referenceOpacity.set(clamped);
    this.referenceOpacityChanged.next(clamped);
  }

  private isWestminsterName(fileName: string): boolean {
    const lower = (fileName || '').toLowerCase();
    return lower.includes('westminster') || lower.includes('wesminster');
  }

  private bumpState(): void {
    this.stateVersion.update((v) => v + 1);
  }
}
