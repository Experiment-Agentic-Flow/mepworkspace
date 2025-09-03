import { Injectable, signal, WritableSignal } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ListDeletionHandler } from '@hcworkspace/shared/content/list-management/model';
import { AssembliesService } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';

/**
 * Handles the validation of list deletion based on designations usage
 */
@Injectable({
  providedIn: 'root',
})
export class AssembliesListDeletionHandler implements ListDeletionHandler {
  constructor(
    private assembliesService: AssembliesService,
  ) {}

  deletionRejected: WritableSignal<boolean> = signal(false);

  /**
   * Checks if a list can be deleted by verifying if any designations in the list or its descendants
   * are currently in use
   * @param listIds Array of IDs for all lists to be checked
   * @returns Observable<boolean> True if the list can be deleted, false otherwise
   */
  canDelete(listIds: string[]): Observable<boolean> {
    // Check if any of the lists has designations in use
    return this.assembliesService.isDesignationInUse(null, listIds).pipe(
      map(hasDesignationsInUse => !hasDesignationsInUse) // Invert the result since we want to know if we CAN delete
    );
  }
}
