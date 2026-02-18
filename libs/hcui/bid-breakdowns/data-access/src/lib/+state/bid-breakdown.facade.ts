import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { BidBreakdownPartialState } from './bid-breakdown.reducer';
import { bidBreakdownQuery } from './bid-breakdown.selectors';
import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';

@Injectable({
  providedIn: 'root',
})
export class BidBreakdownFacade {

  private readonly store = inject(Store<BidBreakdownPartialState>);

  loaded = this.store.selectSignal(bidBreakdownQuery.getLoaded);
  bidBreakdownDefinitions = this.store.selectSignal(bidBreakdownQuery.getBidBreakdownDefinitions);
  selectedBidBreakdown = this.store.selectSignal(bidBreakdownQuery.getSelectedBidBreakdownDefinition);
    
  loadBidBreakdowns(): void {
    this.store.dispatch(BidBreakdownActions.loadBidBreakdowns());
  }

  selectedBidBreakdownDefinition(bidBreakdownDefinition: BidBreakdownDefinition): void {
    this.store.dispatch(BidBreakdownActions.selectedBidBreakdownDefinition({ bidBreakdownDefinition }));
  }
}
