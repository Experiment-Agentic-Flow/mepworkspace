import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { BidBreakdownPartialState } from './bid-breakdown.reducer';
import { bidBreakdownQuery } from './bid-breakdown.selectors';
import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Injectable({
  providedIn: 'root',
})
export class BidBreakdownFacade {
  private readonly store = inject(Store<BidBreakdownPartialState>);
  private readonly estimatesApi = inject(EstimatesApi);

  readonly bidBreakdownDefinitionsLoaded = this.store.selectSignal(bidBreakdownQuery.getBidBreakdownDefinitionsLoaded);
  readonly bidBreakdownDefinitions = this.store.selectSignal(bidBreakdownQuery.getBidBreakdownDefinitions);
  readonly selectedBidBreakdownDefinition = this.store.selectSignal(
    bidBreakdownQuery.getSelectedBidBreakdownDefinition
  );
  readonly bidBreakdowns = this.store.selectSignal(bidBreakdownQuery.getBidBreakdowns);
  readonly calculationStatus = this.store.selectSignal(bidBreakdownQuery.getCalculationStatus);
  readonly loadBidBreakdownState = this.store.selectSignal(bidBreakdownQuery.getLoadBidBreakdownState);
  readonly activeHubEstimateId = this.store.selectSignal(bidBreakdownQuery.getActiveHubEstimateId);

  loadBidBreakdownDefinitions(): void {
    this.store.dispatch(BidBreakdownActions.loadBidBreakdownDefinitions());
  }

  selectBidBreakdownDefinition(bidBreakdownDefinition: BidBreakdownDefinition): void {
    this.store.dispatch(BidBreakdownActions.selectBidBreakdownDefinition({ bidBreakdownDefinition }));
  }

  stopBidBreakdownCalculationHub(): void {
    const estimateId = this.activeHubEstimateId() ?? this.estimatesApi.selectedEstimateId();
    this.store.dispatch(BidBreakdownActions.stopBidBreakdownCalculationHub({ estimateId }));
  }

  initBidBreakdownView(): void {
    this.store.dispatch(BidBreakdownActions.initBidBreakdownView());
  }
}
