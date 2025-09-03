import { WritableSignal } from '@angular/core';
import { Observable } from 'rxjs';

/**
 * Interface for handling list deletion with additional validation
 * This allows components to provide custom validation logic
 * before list deletion occurs
 */
export interface ListDeletionHandler {
    /**
   * Signal that emits when deletion is rejected
   * Consumer components can subscribe to this signal to show custom error messages
   */
  deletionRejected: WritableSignal<boolean>;

  /**
   * Validates if a list can be deleted
   * @param listIds Array of IDs for all lists to be checked (includes the main list and all descendant lists)
   * @returns An observable that emits true if deletion is allowed, false otherwise
   */
  canDelete(listIds: string[]): Observable<boolean>;
}
