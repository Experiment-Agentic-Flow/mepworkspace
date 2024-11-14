import { TypicalsFacade } from './../+state/typicals.facade';
import { Injectable } from '@angular/core';
import { TypicalsApi } from '@hcworkspace/hcui/typicals/api';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Observable } from 'rxjs';
import { SelectedItemsSignalService } from '../services/selected-items-signal.service';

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
    private selectedItemsSignalService: SelectedItemsSignalService
  ) {
    this.isTypicalSuccessfullyCreated$ = this.typicalsFacade.isTypicalSuccessfullyCreated$;
    this.itemsSuccesfullyAddedToTypical$ = this.typicalsFacade.itemsSuccesfullyAddedToTypical$;
    this.isTypicalSuccessfullyUpdated$ = this.typicalsFacade.isTypicalSuccessfullyUpdated$;
  }
  isTypicalSuccessfullyCreated$: Observable<boolean>;
  itemsSuccesfullyAddedToTypical$: Observable<boolean>;
  isTypicalSuccessfullyUpdated$: Observable<boolean>;

  getTypicalDefinition(estimateId: string, id: string) {
    this.typicalsFacade.getTypicalDefinition(estimateId, id);
  }

  resetTypical() {
    this.typicalsFacade.resetTypical();
  }

  getSelectedItems(): EstimateLineItem[] {
    return this.selectedItemsSignalService.getSelectedItems();
  }

  setSelectedItems(items: EstimateLineItem[]): void {
    this.selectedItemsSignalService.setSelectedItems(items);
  }
}
