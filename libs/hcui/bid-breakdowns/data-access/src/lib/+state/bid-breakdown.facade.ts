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

  bidBreakdownDefinitionsLoaded = this.store.selectSignal(bidBreakdownQuery.getBidBreakdownDefinitionsLoaded);
  bidBreakdownDefinitions = this.store.selectSignal(bidBreakdownQuery.getBidBreakdownDefinitions);
  selectedBidBreakdownDefinition = this.store.selectSignal(bidBreakdownQuery.getSelectedBidBreakdownDefinition);
  bidBreakdownsLoaded = this.store.selectSignal(bidBreakdownQuery.getBidBreakdownsLoaded);  
  bidBreakdowns = this.store.selectSignal(bidBreakdownQuery.getBidBreakdowns);
  readonly calculationStatus = this.store.selectSignal(bidBreakdownQuery.getCalculationStatus);
  readonly isLoading = this.store.selectSignal(bidBreakdownQuery.getIsLoading);

  loadBidBreakdownDefinitions(): void {
    this.store.dispatch(BidBreakdownActions.loadBidBreakdownDefinitions());
  }

  selectBidBreakdownDefinition(bidBreakdownDefinition: BidBreakdownDefinition): void {
    this.store.dispatch(BidBreakdownActions.selectBidBreakdownDefinition({ bidBreakdownDefinition }));
  }

  loadBidBreakdowns(bidBreakdownDefinitionId: string): void {
    this.store.dispatch(BidBreakdownActions.loadBidBreakdowns({ bidBreakdownDefinitionId }));
  }

  createBidBreakdownCalculationHub(): void {
    this.store.dispatch(BidBreakdownActions.createBidBreakdownCalculationHub());
  }

  stopBidBreakdownCalculationHub(): void {
    this.store.dispatch(BidBreakdownActions.stopBidBreakdownCalculationHub());
  }

  initBidBreakdownView(): void {
    this.store.dispatch(BidBreakdownActions.initBidBreakdownView());
  }
}
