import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';

import * as PriceFileProcessingActions from './price-file-processing.actions';
import { PriceFileUploadPopupRequest } from '@hcworkspace/sxui/price-file-processing/model';
import * as PriceFileProcessingSelectors from './price-file-processing.selectors';

@Injectable()
export class PriceFileProcessingFacade {
  private readonly store = inject(Store);

  isPriceFileUploadPopupVisible$ = this.store.select(PriceFileProcessingSelectors.isPriceFileUploadPopupVisible);
  getMetricsList$ = this.store.select(PriceFileProcessingSelectors.getMetricsList);

  openPriceFileUploadPopUp = (priceFileUploadPopupRequest: PriceFileUploadPopupRequest) =>
    this.store.dispatch(PriceFileProcessingActions.openPriceFileUploadPopUp({ priceFileUploadPopupRequest }));

  closePriceFileUploadPopUp = (priceFileUploadPopupRequest: PriceFileUploadPopupRequest) =>
    this.store.dispatch(PriceFileProcessingActions.closePriceFileUploadPopUp({ priceFileUploadPopupRequest }));

  getMetrics(pageNumber: number, pageSize?: number) {
    this.store.dispatch(PriceFileProcessingActions.getMetrics({ pageNumber, pageSize }));
  }
}
