import { Injectable, Signal, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
/**
 * Service to handle notifications for estimate item updates.
 * This service allows components to be notified when an estimate item is updated,
 * enabling them to refresh their data accordingly.
 */
export class EstimateItemUpdateNotificationsService {  
  private estimateItemUpdated = signal<number | null>(null);

  /**
   * Notify when an estimate item has been updated
   */
  notifyEstimateItemUpdate(): void {
    this.estimateItemUpdated.set(Date.now()) ;
  }

  /**
   * Get a signal that represents when an estimate item has been updated
   * This can be used by the audit trail component or other components to refresh when needed
   */
  getEstimateItemUpdates(): Signal<number | null> {
    return this.estimateItemUpdated.asReadonly();
  }
}