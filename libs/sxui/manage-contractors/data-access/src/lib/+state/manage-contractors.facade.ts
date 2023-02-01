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
  isAssignPopupVisible$ = this.store.select(ManageContractorsSelectors.isAssignPopupVisible);
  assignPopupData$ = this.store.select(ManageContractorsSelectors.getAssignPopupData);

  constructor(private readonly store: Store) {}

  openAssignPopUp = (assignPopupRequest : AssignPopupRequest) => this.store.dispatch(ManageContractorsActions.openAssignPopUp({assignPopupRequest}));

  closeAssignPopUp = (assignPopupRequest : AssignPopupRequest) => this.store.dispatch(ManageContractorsActions.closeAssignPopUp({assignPopupRequest}));

}
