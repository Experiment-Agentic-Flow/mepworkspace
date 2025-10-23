import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export const LIST_DELETION_HANDLER = new InjectionToken<ListDeletionHandler>('LIST_DELETION_HANDLER');

/**
 * Interface for handling list deletion with additional validation
 * This allows components to provide custom validation logic
 * before list deletion occurs
 */
export interface ListDeletionHandler {
  /** Feature level identifier. This scope value should match that configured as part of the feature options */
  scope: string;

  /**
   * Validates if a list can be deleted
   * @param listIds Array of IDs for all lists to be checked (includes the main list and all descendant lists)
   * @returns An observable that emits true if deletion is allowed, false otherwise
   */
  canDelete(listIds: string[]): Observable<boolean>;
}
