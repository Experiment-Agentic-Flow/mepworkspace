import * as LuckinsActions from './luckins.actions';
import { luckinsQuery } from './luckins.selector';
import { Injectable } from '@angular/core';
import { LuckinsPartialState } from './luckins.reducer';
import { Store } from '@ngrx/store';

@Injectable()
export class LuckinsFacade {
  isPriceUpdatesAvailable$ = this.store.select(luckinsQuery.getLuckinsPriceUpdatesAvailable);
  priceUpdatesResults$ = this.store.select(luckinsQuery.getLuckinsPriceUpdates);
  datePriceUpdateAvailable$ = this.store.select(luckinsQuery.getDatePriceUpdateAvailable);
  priceUpdateSuccess$ = this.store.select(luckinsQuery.getIsPriceUpdateSuccess);
  priceUpdateFailed$ = this.store.select(luckinsQuery.getIsPriceUpdateFailed);
  priceUpdatePending$ = this.store.select(luckinsQuery.getIsPriceUpdatePending);
  priceUpdateUndefined$ = this.store.select(luckinsQuery.getIsPriceUpdateUndefined);

  constructor(private store: Store<LuckinsPartialState>) {}

  checkForPriceUpdate() {
    this.store.dispatch(LuckinsActions.checkForPriceUpdates());
  }

  cancelCheckForPriceUpdate() {
    this.store.dispatch(LuckinsActions.cancelCheckForPriceUpdates());
  }

  applyPriceUpdate() {
    this.store.dispatch(LuckinsActions.applyPriceUpdate());
  }
}
