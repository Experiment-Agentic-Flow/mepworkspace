import { Injectable } from '@angular/core';

export interface WpCreationContext {
  wpId: string;
  wpName: string;
  trimbleConnectProjectId: string;
  modelId: string;
  modelName: string;
  /** Carry form data so the viewer can inject the WP into its assembly store */
  dueDate?: string;
  startDate?: string;
  description?: string;
  color?: string;
  status?: string;
  tags?: string[];
}

/**
 * Singleton service that bridges the WP creation dropdown
 * and the 3D viewer when a user chooses "Create + Add 3D".
 *
 * The dropdown stores context, navigates to the viewer route,
 * and the viewer reads + clears it on init.
 */
@Injectable({ providedIn: 'root' })
export class WpCreationContextService {
  private context: WpCreationContext | null = null;

  setContext(ctx: WpCreationContext): void {
    this.context = ctx;
  }

  getAndClear(): WpCreationContext | null {
    const ctx = this.context;
    this.context = null;
    return ctx;
  }

  hasContext(): boolean {
    return this.context !== null;
  }
}
