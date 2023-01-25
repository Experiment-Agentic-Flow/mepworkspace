import { Injectable } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as ManageContractorsActions from './manage-contractors.actions';
import * as ManageContractorsFeature from './manage-contractors.reducer';
import * as ManageContractorsSelectors from './manage-contractors.selectors';
import { AssignPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';

@Injectable()
export class ManageContractorsFacade {
  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  loaded$ = this.store.pipe(select(ManageContractorsSelectors.getManageContractorsLoaded));
  allManageContractors$ = this.store.pipe(select(ManageContractorsSelectors.getAllManageContractors));
  selectedManageContractors$ = this.store.pipe(select(ManageContractorsSelectors.getSelected));
  isAssignPopupVisible$ = this.store.select(ManageContractorsSelectors.isAssignPopupVisible);

  constructor(private readonly store: Store) {}

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  init() {
    this.store.dispatch(ManageContractorsActions.initManageContractors());
  }

  openAssignPopUp = (assignPopupRequest : AssignPopupRequest) => this.store.dispatch(ManageContractorsActions.openAssignPopUp({assignPopupRequest}));
}
