import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { DistributorPricingPartialState } from './distributor-pricing.reducer';
import { distributorPricingQuery } from './distributor-pricing.selectors';
import * as DistributorPricingActions from './distributor-pricing.actions';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';
import { Actions, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';

@Injectable()
export class DistributorPricingFacade {
  isPublishPricingItemsSuccess$ = this.actions$.pipe(ofType(DistributorPricingActions.publishPricingItemsSuccess));
  isPublishPricingItemsFailure$ = this.actions$.pipe(ofType(DistributorPricingActions.publishPricingItemsFailure));
  isPublishDistributorsSuccess$ = this.actions$.pipe(ofType(DistributorPricingActions.publishDistributorsSuccess));
  isPublishDistributorsFailure$ = this.actions$.pipe(ofType(DistributorPricingActions.publishDistributorsFailure));
  isApplyingPrices$ = this.store.select(distributorPricingQuery.getIsApplyingPrices);
  isApplyPricingSelectionsSuccess$ = this.actions$.pipe(
    ofType(DistributorPricingActions.applyPricingSelectionsSuccess)
  );
  correlationId$ = this.store.select(distributorPricingQuery.getCorrelationId);
  selectedDistributors$ = this.store.select(distributorPricingQuery.getSelectedDistributors);

  constructor(private store: Store<DistributorPricingPartialState>, private actions$: Actions) {}

  publishDistributors(distributors: Distributor[]) {
    this.store.dispatch(
      DistributorPricingActions.publishDistributors({
        payload: distributors,
      })
    );
  }

  publishPricingItems(applicationId: string, aggregateId: string, pricingItems: PricingItem[]) {
    this.store.dispatch(
      DistributorPricingActions.publishPricingItems({
        payload: {
          applicationId,
          aggregateId,
          pricingItems,
        },
      })
    );
  }

  pricingRequestCompleted() {
    this.store.dispatch(DistributorPricingActions.pricingRequestCompleted());
  }

  pricingRequestCancelled() {
    this.store.dispatch(DistributorPricingActions.pricingRequestCancelled());
  }

  applyPricingSelections() {
    this.store.dispatch(DistributorPricingActions.applyPricingSelections());
  }
}
