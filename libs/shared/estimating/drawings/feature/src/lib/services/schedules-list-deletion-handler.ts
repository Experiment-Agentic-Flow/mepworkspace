import { Inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ListDeletionHandler } from '@hcworkspace/shared/content/list-management/model';
import { ProviderScope, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { featureScopeName } from '../transloco.scope';

/**
 * Handles the validation of list deletion based on designations usage
 */
@Injectable({
  providedIn: 'root',
})
export class SchedulesListDeletionHandler implements ListDeletionHandler {
  scope = featureScopeName;

  constructor(
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[]
  ) {}

  /**
   * Checks if a list can be deleted by verifying if any schedules in the list
   * are currently in use
   * @param listIds Array of IDs for all lists to be checked
   * @returns Observable<boolean> True if the list can be deleted, false otherwise
   */
  canDelete(listIds: string[]): Observable<boolean> {
    // Not implemented yet - never allow deletion
    return of(false);
  }
}
