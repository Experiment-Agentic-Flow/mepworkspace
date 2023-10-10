import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { DistributorManagementPartialState } from './distributor-management.reducer';
import { distributorManagementQuery } from './distributor-management.selectors';
import * as DistributorManagementActions from './distributor-management.actions';

@Injectable()
export class DistributorManagementFacade {
  myDistributors$ = this.store.select(distributorManagementQuery.getMyDistributors);
  approvedDistributors$ = this.store.select(distributorManagementQuery.getApprovedDistributors);
  erpVendors$ = this.store.select(distributorManagementQuery.getErpVendors);

  constructor(private store: Store<DistributorManagementPartialState>) {}

  loadMyDistributors(pageNumber = 1, pageSize= 100) {
    this.store.dispatch(DistributorManagementActions.loadMyDistributors({ pageNumber, pageSize }));
  }

  loadErpVendors(pageNumber = 1, pageSize = 100) {
    this.store.dispatch(DistributorManagementActions.loadErpVendors({ pageNumber, pageSize }));
  }

  distributorDeleted(relationshipId: string) {
    this.store.dispatch(DistributorManagementActions.distributorDeleted({ relationshipId: relationshipId }));
  }
}
