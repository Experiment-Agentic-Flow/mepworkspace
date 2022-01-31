import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { DistributorManagementPartialState } from './distributor-management.reducer';
import { myDistributorsQuery } from './distributor-management.selectors';
import * as DistributorManagementActions from './distributor-management.actions';

@Injectable()
export class DistributorManagementFacade {
  myDistributors$ = this.store.select(myDistributorsQuery.getMyDistributors);
  approvedDistributors$ = this.store.select(myDistributorsQuery.getApprovedDistributors);

  isDeleteDistributorSuccess$ = this.store.select(myDistributorsQuery.getIsDeleteDistributorSuccess);
  isDeleteDistributorFailed$ = this.store.select(myDistributorsQuery.getIsDeleteDistributorFailed);

  constructor(private store: Store<DistributorManagementPartialState>) {}

  loadMyDistributors() {
    this.store.dispatch(DistributorManagementActions.loadMyDistributors());
  }

  reloadMyDistributors() {
    this.store.dispatch(DistributorManagementActions.reloadMyDistributors());
  }

  deleteDistributor(relationshipId: string) {
    this.store.dispatch(DistributorManagementActions.deleteDistributor({ payload: relationshipId }));
  }
}
