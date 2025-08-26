import { Injectable, Signal, signal } from '@angular/core';

/**
 * Service for managing grid refresh operations without reloading data
 * Uses signals to notify components when a refresh is needed
 */
@Injectable({
  providedIn: 'root',
})
export class GridRefreshService {
  private gridRefreshTrigger = signal<number | null>(null);

  /**
   * Triggers a refresh of the grid without reloading data from the server
   * This is useful for visual refreshes after layout changes, collapsing panels, etc.
   */
  triggerGridRefreshWithoutDataReload(): void {
    this.gridRefreshTrigger.update((value) => (value === null ? 1 : value + 1));
  }

  /**
   * Signal that triggers when grid should refresh without data reload
   */
  getGridRefreshTrigger(): Signal<number | null> {
    return this.gridRefreshTrigger.asReadonly();
  }
}
