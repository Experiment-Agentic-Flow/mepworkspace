import { Injectable } from '@angular/core';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountFacade } from '../+state/autocount.facade';

/**
 * `AutocountApiService`
 * Implements the AutocountApi interface that provides access to drawings related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the AutocountApi. It is not intended to be used directly.
 * Consumers should instead inject the AutocountApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class AutocountApiService implements AutocountApi {
  readonly activeContext$ = this.autocountFacade.activeContext$;

  constructor(private autocountFacade: AutocountFacade) {}

  /**
   * Run AI for selected drawings
   * @param estimateId Estimate ID
   * @param drawingsPngPath List of drawings PNG paths
   * @param categoriesIds List of categories IDs
   */
  runAIForSelectedDrawings(estimateId: string, drawingsPngPath: string[], categoriesIds: string[]): void {
    this.autocountFacade.runAIForSelectedDrawings(estimateId, drawingsPngPath, categoriesIds);
  }
}
