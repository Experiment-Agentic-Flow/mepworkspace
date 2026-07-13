import { Injectable } from '@angular/core';

export type FocusType = 'assembly' | 'workPackage';

export interface FocusAssemblyInfo {
  id: string;
  name: string;
  itemIds: string[];
  color: string;
  partCount: number;
  status?: string;
}

export interface FocusNavigationContext {
  focusType: FocusType;
  trimbleConnectProjectId: string;
  /** Corsa / Trimble Connect display name for the parent project (shop focus header). */
  projectName?: string;
  models: { modelId: string; modelName: string }[];

  /**
   * Snapshot of all models that were loaded on the viewer when opening Focus (including reference overlays).
   * Used by the Focus page BOM panel for Westminster/Corsa schedule resolution; 3D load uses `models` only.
   */
  bomScheduleModels?: { modelId: string; modelName: string }[];

  // Assembly focus fields
  assemblyId?: string;
  assemblyName?: string;
  assemblyItemIds?: string[];
  assemblyColor?: string;
  assemblyPartCount?: number;
  assemblyStatus?: string;

  // Work package focus fields
  workPackageId?: string;
  workPackageName?: string;
  workPackageAssemblies?: FocusAssemblyInfo[];
  workPackageLoosePartIds?: string[];

  /**
   * When true, main viewer uses soft-focus (ghost) after load; Focus page uses hard isolate.
   * Used when entering focus from WP list/home (`/viewer-3d?wpFocus=true`).
   */
  softFocusStyle?: boolean;
}

/**
 * Singleton service that bridges the 3D viewer's "Open in Focus" button
 * and the Focus page's embedded viewer.
 *
 * The 3D viewer stores context, navigates to /focus?focusContext=true,
 * and the Focus page's viewer reads + clears it on init.
 */
@Injectable({ providedIn: 'root' })
export class FocusNavigationContextService {
  private context: FocusNavigationContext | null = null;

  setContext(ctx: FocusNavigationContext): void {
    this.context = ctx;
  }

  /** Non-destructive read so the Focus page can grab data before the embedded viewer clears it. */
  peek(): FocusNavigationContext | null {
    return this.context ? { ...this.context } : null;
  }

  getAndClear(): FocusNavigationContext | null {
    const ctx = this.context;
    this.context = null;
    return ctx;
  }

  hasContext(): boolean {
    return this.context !== null;
  }
}
