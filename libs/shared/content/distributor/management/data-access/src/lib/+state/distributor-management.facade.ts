import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { DistributorManagementPartialState } from './distributor-management.reducer';
import { myDistributorsQuery } from './distributor-management.selectors';
import * as DistributorManagementActions from './distributor-management.actions';

@Injectable()
export class DistributorManagementFacade {
  myDistributors$ = this.store.select(myDistributorsQuery.getMyDistributors);
  distributors$ = this.store.select(myDistributorsQuery.getDistributors);
  approvedDistributors$ = this.store.select(myDistributorsQuery.getApprovedDistributors);

  constructor(private store: Store<DistributorManagementPartialState>) {}

  loadMyDistributors() {
    this.store.dispatch(DistributorManagementActions.loadMyDistributors());
  }

  loadDistributors(pageNumber = 1, pageSize= 100) {
    this.store.dispatch(DistributorManagementActions.loadDistributors({ pageNumber, pageSize }));
  }

  distributorDeleted(relationshipId: string) {
    this.store.dispatch(DistributorManagementActions.distributorDeleted({ relationshipId: relationshipId }));
  }
}
