import { Injectable, signal } from '@angular/core';
import { Params, Router } from '@angular/router';

/** Default when the user opens the viewer or focus without a stored origin (e.g. deep link). */
const DEFAULT_RETURN_COMMANDS: readonly string[] = ['/projects'];

/**
 * Stores return routes for the 3D Viewer and Focus:
 * - **Primary** (`setReturnTarget`): where the Viewer goes on back (e.g. Project Details with `?tab=`).
 * - **Focus** (`setFocusReturnTarget`): where Focus goes on back — typically `/viewer-3d` with the same
 *   query params as when the user left the viewer, so Viewer → Focus → back restores the viewer without
 *   skipping to Project Details.
 */
@Injectable({ providedIn: 'root' })
export class NavigationOriginService {
  private readonly returnCommands = signal<readonly string[] | null>(null);
  private readonly returnQueryParams = signal<Params | null>(null);

  private readonly focusReturnCommands = signal<readonly string[] | null>(null);
  private readonly focusReturnQueryParams = signal<Params | null>(null);

  /**
   * Call before navigating to `/viewer-3d` from Projects or Work Packages (not used when opening Focus from the viewer).
   * Optional `queryParams` are applied on `navigateBack` (e.g. `{ tab: 'dashboard' }` for project details).
   */
  setReturnTarget(commands: readonly string[], queryParams?: Params): void {
    this.returnCommands.set(commands.length > 0 ? [...commands] : null);
    this.returnQueryParams.set(queryParams !== undefined ? { ...queryParams } : null);
  }

  getReturnTarget(): readonly string[] | null {
    return this.returnCommands();
  }

  getReturnQueryParams(): Params | null {
    return this.returnQueryParams();
  }

  /**
   * Merges into stored return query params (e.g. override `tab` when drilling viewer → Focus for a work package).
   * No-op if no return route is set.
   */
  mergeReturnQueryParams(queryParams: Params): void {
    const cmds = this.returnCommands();
    if (!cmds?.length) {
      return;
    }
    const prev = this.returnQueryParams() ?? {};
    this.returnQueryParams.set({ ...prev, ...queryParams });
  }

  hasReturnTarget(): boolean {
    const t = this.returnCommands();
    return t !== null && t.length > 0;
  }

  clearReturnTarget(): void {
    this.returnCommands.set(null);
    this.returnQueryParams.set(null);
  }

  /**
   * Call immediately before navigating from `/viewer-3d` to `/focus` so Focus "back" returns to the viewer
   * with the same query string (e.g. `projectId`).
   */
  setFocusReturnTarget(commands: readonly string[], queryParams?: Params): void {
    this.focusReturnCommands.set(commands.length > 0 ? [...commands] : null);
    this.focusReturnQueryParams.set(queryParams !== undefined ? { ...queryParams } : null);
  }

  clearFocusReturnTarget(): void {
    this.focusReturnCommands.set(null);
    this.focusReturnQueryParams.set(null);
  }

  /**
   * Focus page back: goes to {@link setFocusReturnTarget} when set (viewer), otherwise {@link navigateBack}.
   */
  navigateBackFromFocus(
    router: Router,
    fallbackCommands: readonly string[] = DEFAULT_RETURN_COMMANDS,
    fallbackQueryParams?: Params
  ): void {
    const fc = this.focusReturnCommands();
    if (fc !== null && fc.length > 0) {
      const fq = this.focusReturnQueryParams();
      this.clearFocusReturnTarget();
      if (fq != null && Object.keys(fq).length > 0) {
        void router.navigate([...fc], { queryParams: fq });
      } else {
        void router.navigate([...fc]);
      }
      return;
    }
    this.navigateBack(router, fallbackCommands, fallbackQueryParams);
  }

  /**
   * Navigates to the stored origin, or `fallback` when none was set.
   */
  navigateBack(
    router: Router,
    fallbackCommands: readonly string[] = DEFAULT_RETURN_COMMANDS,
    fallbackQueryParams?: Params
  ): void {
    const commands = this.returnCommands() ?? fallbackCommands;
    const queryParams = this.returnQueryParams() ?? fallbackQueryParams;
    if (queryParams != null) {
      void router.navigate([...commands], { queryParams });
    } else {
      void router.navigate([...commands]);
    }
  }
}
