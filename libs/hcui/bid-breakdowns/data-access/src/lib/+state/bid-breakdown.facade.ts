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

  readonly bidBreakdownDefinitionsLoaded = this.store.selectSignal(bidBreakdownQuery.getBidBreakdownDefinitionsLoaded);
  readonly bidBreakdownDefinitions = this.store.selectSignal(bidBreakdownQuery.getBidBreakdownDefinitions);
  readonly selectedBidBreakdownDefinition = this.store.selectSignal(
    bidBreakdownQuery.getSelectedBidBreakdownDefinition
  );
  readonly bidBreakdowns = this.store.selectSignal(bidBreakdownQuery.getBidBreakdowns);
  readonly calculationStatus = this.store.selectSignal(bidBreakdownQuery.getCalculationStatus);
  readonly loadBidBreakdownState = this.store.selectSignal(bidBreakdownQuery.getLoadBidBreakdownState);

  loadBidBreakdownDefinitions(): void {
    this.store.dispatch(BidBreakdownActions.loadBidBreakdownDefinitions());
  }

  selectBidBreakdownDefinition(bidBreakdownDefinition: BidBreakdownDefinition): void {
    this.store.dispatch(BidBreakdownActions.selectBidBreakdownDefinition({ bidBreakdownDefinition }));
  }

  stopBidBreakdownCalculationHub(): void {
    this.store.dispatch(BidBreakdownActions.stopBidBreakdownCalculationHub());
  }

  initBidBreakdownView(): void {
    this.store.dispatch(BidBreakdownActions.initBidBreakdownView());
  }
}
