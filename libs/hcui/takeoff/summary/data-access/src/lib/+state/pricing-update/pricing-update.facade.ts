import { Store } from '@ngrx/store';
import { PricingUpdatePartialState as PricingUpdatePartialState } from './pricing-update.reducer';
import { Observable } from 'rxjs';
import { pricingUpdateQuery } from './pricing-update.selectors';
import * as ManufacturerPriceUpdateActions from './pricing-update.actions';
import { Injectable, Signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class PricingUpdateFacade {
  pricingUpdateStatus$: Observable<{ progress: number; progressText: string }>;
  signalRConnected: Signal<boolean>;

  constructor(private store: Store<PricingUpdatePartialState>) {
    this.store = store;
    this.pricingUpdateStatus$ = this.store.select(pricingUpdateQuery.getPricingUpdateStatus);
    this.signalRConnected = this.store.selectSignal(pricingUpdateQuery.getSignalRConnected);
  }

  createPricingUpdateConnection(manufacturerPriceUpdateId: string) {
    this.store.dispatch(
      ManufacturerPriceUpdateActions.createPricingUpdateConnection({ pricingUpdateId: manufacturerPriceUpdateId })
    );
  }

  disconnectPricingUpdate(manufacturerPriceUpdateId: string) {
    this.store.dispatch(
      ManufacturerPriceUpdateActions.disconnectPricingUpdate({ pricingUpdateId: manufacturerPriceUpdateId })
    );
  }

  applyPricingUpdates(pricingUpdateId: string, estimateId: string) {
    this.store.dispatch(
      ManufacturerPriceUpdateActions.applyPricingUpdates({ pricingUpdateId, estimateId })
    );
  }
}
