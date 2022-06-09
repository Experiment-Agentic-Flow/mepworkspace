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
  isPriceUpdateSuccess$ = this.store.select(luckinsQuery.getIsPriceUpdateSuccess);
  isPriceUpdateFailed$ = this.store.select(luckinsQuery.getIsPriceUpdateFailed);
  isPriceUpdatePending$ = this.store.select(luckinsQuery.getIsPriceUpdatePending);
  isPriceUpdateUndefined$ = this.store.select(luckinsQuery.getIsPriceUpdateUndefined);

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
