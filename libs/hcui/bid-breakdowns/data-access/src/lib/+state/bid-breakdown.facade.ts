import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { BidBreakdownPartialState } from './bid-breakdown.reducer';
import { bidBreakdownQuery } from './bid-breakdown.selectors';

@Injectable({
  providedIn: 'root',
})
export class BidBreakdownFacade {

  private readonly store = inject(Store<BidBreakdownPartialState>);

  loaded = this.store.selectSignal(bidBreakdownQuery.getLoaded);
  bidBreakdowns = this.store.selectSignal(bidBreakdownQuery.getBidBreakdowns);
  error = this.store.selectSignal(bidBreakdownQuery.getError);
  isBusy = this.store.selectSignal(bidBreakdownQuery.getStatus);

  loadBidBreakdowns(): void {
    this.store.dispatch(BidBreakdownActions.loadBidBreakdowns());
  }
}
