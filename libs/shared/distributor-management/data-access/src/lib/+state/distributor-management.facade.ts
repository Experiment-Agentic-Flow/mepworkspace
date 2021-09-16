import { Injectable } from '@angular/core';

import { select, Store, Action } from '@ngrx/store';

import * as fromDistributorManagement from './distributor-management.reducer';
import * as DistributorManagementSelectors from './distributor-management.selectors';

@Injectable()
export class DistributorManagementFacade {
  loaded$ = this.store.pipe(select(DistributorManagementSelectors.getDistributorManagementLoaded));
  allDistributorManagement$ = this.store.pipe(select(DistributorManagementSelectors.getAllDistributorManagement));
  selectedDistributorManagement$ = this.store.pipe(select(DistributorManagementSelectors.getSelected));

  constructor(private store: Store<fromDistributorManagement.DistributorManagementPartialState>) {}

  dispatch(action: Action) {
    this.store.dispatch(action);
  }
}
