import { Store } from '@ngrx/store';
import { PricingUpdatePartialState as PricingUpdatePartialState } from './pricing-update.reducer';
import { Observable } from 'rxjs';
import { pricingUpdateQuery } from './pricing-update.selectors';
import * as PricingUpdateActions from './pricing-update.actions';
import { Injectable, Signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class PricingUpdateFacade {
  pricingUpdateStatus$: Observable<{ progress: number; progressText: string }>;
  signalRConnected: Signal<boolean>;

  constructor(private store: Store<PricingUpdatePartialState>) {
    this.pricingUpdateStatus$ = this.store.select(pricingUpdateQuery.getPricingUpdateStatus);
    this.signalRConnected = this.store.selectSignal(pricingUpdateQuery.getSignalRConnected);
  }

  createPricingUpdateConnection(pricingUpdateId: string) {
    this.store.dispatch(
      PricingUpdateActions.createPricingUpdateConnection({ pricingUpdateId: pricingUpdateId })
    );
  }

  disconnectPricingUpdate(pricingUpdateId: string) {
    this.store.dispatch(
      PricingUpdateActions.disconnectPricingUpdate({ pricingUpdateId: pricingUpdateId })
    );
  }

  applyPricingUpdates(pricingUpdateId: string, estimateId: string, overwriteEstimatePrices: boolean) {
    this.store.dispatch(
      PricingUpdateActions.applyPricingUpdates({ pricingUpdateId, estimateId, overwriteEstimatePrices })
    );
  }
}
