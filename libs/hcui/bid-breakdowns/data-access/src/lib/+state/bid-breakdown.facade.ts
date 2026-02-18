import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { BidBreakdownPartialState } from './bid-breakdown.reducer';
import { bidBreakdownQuery } from './bid-breakdown.selectors';
import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdowns/model';

@Injectable({
  providedIn: 'root',
})
export class BidBreakdownFacade {

  private readonly store = inject(Store<BidBreakdownPartialState>);

  loaded = this.store.selectSignal(bidBreakdownQuery.getLoaded);
  bidBreakdowns = this.store.selectSignal(bidBreakdownQuery.getBidBreakdowns);
  selectedBidBreakdown = this.store.selectSignal(bidBreakdownQuery.getSelectedBidBreakdownItem);
    
  loadBidBreakdowns(): void {
    this.store.dispatch(BidBreakdownActions.loadBidBreakdowns());
  }

  selectedBidBreakdownItem(bidBreakdownItem: BidBreakdownItem): void {
    this.store.dispatch(BidBreakdownActions.selectedBidBreakdownItem({ bidBreakdownItem }));
  }
}
