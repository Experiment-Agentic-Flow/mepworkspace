import { TypicalsFacade } from '@hcworkspace/hcui/takeoff/typicals/data-access';
import { Injectable } from '@angular/core';
import { TypicalsApi } from '@hcworkspace/hcui/takeoff/typicals/api';
import { Observable } from 'rxjs';
import { TypicalsService } from '@hcworkspace/hcui/takeoff/typicals/data-access';

/**
 * `TypicalsApiService`
 * Implements the TypicalsApi interface that provides access to typicals related state
 *
 * IMPORTANT: This class is responsible for satisfying the TypicalsApi. It is not intended to be used directly.
 * Consumers should instead inject the EstimatesApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class TypicalsApiService implements TypicalsApi {
  constructor(
    private typicalsFacade: TypicalsFacade,
    private typicalsService: TypicalsService
  ) {
    this.isTypicalSuccessfullyCreated$ = this.typicalsFacade.isTypicalSuccessfullyCreated$;
    this.itemsSuccesfullyAddedToTypical$ = this.typicalsFacade.itemsSuccesfullyAddedToTypical$;
    this.isTypicalSuccessfullyUpdated$ = this.typicalsFacade.isTypicalSuccessfullyUpdated$;
    this.editTypicalSuccess$ = this.typicalsFacade.editTypicalSuccess$;
    this.addItemsToTypicalSuccess$ = this.typicalsFacade.addItemsToTypicalSuccess$;
  }

  isTypicalSuccessfullyCreated$: Observable<boolean>;
  itemsSuccesfullyAddedToTypical$: Observable<boolean>;
  isTypicalSuccessfullyUpdated$: Observable<boolean>;
  editTypicalSuccess$: Observable<{ typicalHeaderId: string }>;
  addItemsToTypicalSuccess$: Observable<{ typicalHeaderId: string }>;

  getTypicalDefinition(estimateId: string, id: string) {
    return this.typicalsFacade.getTypicalDefinition(estimateId, id);
  }

  resetTypical() {
    this.typicalsFacade.resetTypical();
  }

  getTypicalRowDetails(estimateId: string, id: string) {
    return this.typicalsService.getTypicalDefinition(estimateId, id);
  }

  addItemsToTypical(typicalHeaderId: string, typicalDefinitionIds: string[]) {
    return this.typicalsFacade.addItemsToTypical(typicalHeaderId, typicalDefinitionIds);
  }
}
