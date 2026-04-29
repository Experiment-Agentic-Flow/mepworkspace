import { Injectable } from '@angular/core';

export interface DashboardModelContext {
  trimbleConnectProjectId: string;
  modelId: string;
  modelName: string;
  /** When true, skip post-load full-model `fitToView` (see viewer `skipPostLoadFit` query / Focus pipeline). */
  skipPostLoadFit?: boolean;
}

/**
 * Singleton service that bridges the Project Dashboard
 * and the 3D viewer when a user clicks a model tile.
 *
 * The dashboard stores context, navigates to the viewer route,
 * and the viewer reads + clears it on init.
 */
@Injectable({ providedIn: 'root' })
export class DashboardModelContextService {
  private context: DashboardModelContext | null = null;

  setContext(ctx: DashboardModelContext): void {
    this.context = ctx;
  }

  getAndClear(): DashboardModelContext | null {
    const ctx = this.context;
    this.context = null;
    return ctx;
  }

  hasContext(): boolean {
    return this.context !== null;
  }
}
