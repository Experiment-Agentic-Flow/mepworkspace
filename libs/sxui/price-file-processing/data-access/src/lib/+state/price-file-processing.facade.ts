import { Injectable, inject } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as PriceFileProcessingActions from './price-file-processing.actions';
import * as PriceFileProcessingFeature from './price-file-processing.reducer';
import * as PriceFileProcessingSelectors from './price-file-processing.selectors';
import { PriceFileUploadPopupRequest } from '@hcworkspace/sxui/price-file-processing/model';

@Injectable()
export class PriceFileProcessingFacade {
  private readonly store = inject(Store);

  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  isPriceFileUploadPopupVisible$ = this.store.select(PriceFileProcessingSelectors.isPriceFileUploadPopupVisible);

  openPriceFileUploadPopUp = (priceFileUploadPopupRequest: PriceFileUploadPopupRequest) =>
    this.store.dispatch(PriceFileProcessingActions.openPriceFileUploadPopUp({ priceFileUploadPopupRequest }));

  closePriceFileUploadPopUp = (priceFileUploadPopupRequest: PriceFileUploadPopupRequest) =>
    this.store.dispatch(PriceFileProcessingActions.closePriceFileUploadPopUp({ priceFileUploadPopupRequest }));
}
