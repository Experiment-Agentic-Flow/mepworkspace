import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { DistributorPricingPartialState } from './distributor-pricing.reducer';
import { distributorPricingQuery } from './distributor-pricing.selectors';
import * as DistributorPricingActions from './distributor-pricing.actions';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

@Injectable()
export class DistributorPricingFacade {
  selectedDistributors$ = this.store.select(distributorPricingQuery.getSelectedDistributors);

  constructor(private store: Store<DistributorPricingPartialState>) {}

  selectDistributors(distributors: Distributor[]) {
    this.store.dispatch(DistributorPricingActions.selectDistributors({ payload: distributors }));
  }
}
