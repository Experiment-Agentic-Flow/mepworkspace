import { Injectable, Signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdowns/model';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { bidBreakdownQuery } from './bid-breakdown.selectors';
import { BidBreakdownPartialState } from './bid-breakdown.reducer';

@Injectable({
  providedIn: 'root',
})
export class BidBreakdownFacade {
  loaded = this.store.selectSignal(bidBreakdownQuery.getLoaded);
  bidBreakdowns = this.store.selectSignal(bidBreakdownQuery.getBidBreakdowns);
  selectedBidBreakdown = this.store.selectSignal(bidBreakdownQuery.getSelectedBidBreakdownItem);
  
  error = this.store.selectSignal(bidBreakdownQuery.getError);
  isBusy = this.store.selectSignal(bidBreakdownQuery.getStatus);

  constructor(private store: Store<BidBreakdownPartialState>) {}

  loadBidBreakdowns(): void {
    this.store.dispatch(BidBreakdownActions.loadBidBreakdowns());
  }

  selectedBidBreakdownItem(bidBreakdownItem: BidBreakdownItem): void {
    this.store.dispatch(BidBreakdownActions.selectedBidBreakdownItem({ bidBreakdownItem }));
  }
}
