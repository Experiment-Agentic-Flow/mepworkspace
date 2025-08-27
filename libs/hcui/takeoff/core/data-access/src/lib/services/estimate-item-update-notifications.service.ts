import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
/**
 * Service to handle notifications for estimate item updates.
 * This service allows components to be notified when an estimate item is updated,
 * enabling them to refresh their data accordingly.
 */
export class EstimateItemUpdateNotificationsService {
  private estimateItemUpdated = new Subject<void>();

  /**
   * Notify when an estimate item has been updated
   */
  notifyEstimateItemUpdate(): void {
    this.estimateItemUpdated.next();
  }

  /**
   * Get an observable that emits when an estimate item has been updated
   * This can be used by the audit trail component or other components to refresh when needed
   */
  getEstimateItemUpdates$(): Observable<void> {
    return this.estimateItemUpdated.asObservable();
  }
}
