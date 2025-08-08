import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EstimateItemUpdateNotificationsService {
  private estimateItemUpdated$ = new BehaviorSubject<{ timestamp: number } | null>(null);

  /**
   * Notify the audit trail that an estimate item has been updated
   * @param itemId The ID of the updated estimate item
   */
  notifyEstimateItemUpdate(): void {
    this.estimateItemUpdated$.next({ timestamp: Date.now() });
  }

  /**
   * Get an observable that emits when an estimate item has been updated
   * This can be used by the audit trail component to refresh when needed
   */
  getEstimateItemUpdates(): Observable<{ timestamp: number } | null> {
    return this.estimateItemUpdated$.asObservable();
  }
}
