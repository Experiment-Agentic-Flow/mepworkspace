import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { DistributorPricingPartialState } from './distributor-pricing.reducer';
import { distributorPricingQuery } from './distributor-pricing.selectors';
import * as DistributorPricingActions from './distributor-pricing.actions';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';
import { Actions, ofType } from '@ngrx/effects';

@Injectable()
export class DistributorPricingFacade {
  selectedDistributors$ = this.store.select(distributorPricingQuery.getSelectedDistributors);
  isPublishPricingItemsSuccess$ = this.actions$.pipe(ofType(DistributorPricingActions.publishPricingItemsSuccess));
  isPublishPricingItemsFailure$ = this.actions$.pipe(ofType(DistributorPricingActions.publishPricingItemsFailure));

  constructor(private store: Store<DistributorPricingPartialState>, private actions$: Actions) {}

  selectDistributors(distributors: Distributor[]) {
    this.store.dispatch(DistributorPricingActions.selectDistributors({ payload: distributors }));
  }

  publishPricingItems(applicationId: string, aggregateId: string, pricingItems: PricingItem[]){
    this.store.dispatch(DistributorPricingActions.publishPricingItems({payload: {
      applicationId,
      aggregateId,
      pricingItems
    }}))
  }
}
