import { Store } from '@ngrx/store';
import { ManufacturerPriceUpdatePartialState } from './manufacturer-price-update.reducer';
import { Observable } from 'rxjs';
import { manufacturerPriceUpdateQuery } from './manufacturer-price-update.selectors';
import * as ManufacturerPriceUpdateActions from './manufacturer-price-update.actions';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ManufacturerPriceUpdateFacade {
  pricingUpdateStatus$: Observable<{ progress: number; progressText: string }>;

  constructor(private store: Store<ManufacturerPriceUpdatePartialState>) {
    this.store = store;
    this.pricingUpdateStatus$ = this.store.select(manufacturerPriceUpdateQuery.getPricingUpdateStatus);
  }

  createManufacturerPriceUpdateConnection(manufacturerPriceUpdateId: string) {
    this.store.dispatch(
      ManufacturerPriceUpdateActions.createManufacturerPriceUpdateConnection({ manufacturerPriceUpdateId })
    );
  }

  disconnectManufacturerPriceUpdate(manufacturerPriceUpdateId: string) {
    this.store.dispatch(
      ManufacturerPriceUpdateActions.disconnectManufacturerPriceUpdate({ manufacturerPriceUpdateId })
    );
  }

  manufacturerPricingUpdate(groupId: string, estimateId: string, acceptMockPriceUpdates: boolean) {
    this.store.dispatch(
      ManufacturerPriceUpdateActions.manufacturerPricingUpdate({ groupId, estimateId, acceptMockPriceUpdates })
    );
  }

  applyManufacturerPriceUpdates(groupId: string, estimateId: string, requestId: string) {
    this.store.dispatch(
      ManufacturerPriceUpdateActions.applyManufacturerPriceUpdates({ groupId, estimateId, requestId })
    );
  }
}
