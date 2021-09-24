import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { DistributorManagementPartialState } from './distributor-management.reducer';
import { myDistributorsQuery } from './distributor-management.selectors';
import * as DistributorManagementActions from './distributor-management.actions';

@Injectable()
export class DistributorManagementFacade {
  myDistributors$ = this.store.select(myDistributorsQuery.getMyDistributors);

  constructor(private store: Store<DistributorManagementPartialState>) {}

  loadMyDistributors() {
    this.store.dispatch(DistributorManagementActions.loadMyDistributors());
  }
}
