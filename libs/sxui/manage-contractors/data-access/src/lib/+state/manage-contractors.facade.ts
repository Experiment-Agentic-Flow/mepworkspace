import { Injectable } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as ManageContractorsActions from './manage-contractors.actions';
import * as ManageContractorsFeature from './manage-contractors.reducer';
import * as ManageContractorsSelectors from './manage-contractors.selectors';
import { AssignPopupRequest, UploadPopupRequest, EditPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';

@Injectable()
export class ManageContractorsFacade {
  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  isAssignPopupVisible$ = this.store.select(ManageContractorsSelectors.isAssignPopupVisible);
  assignPopupData$ = this.store.select(ManageContractorsSelectors.getAssignPopupData);
  isUploadPopupVisible$ = this.store.select(ManageContractorsSelectors.isUploadPopupVisible);
  getAllRelationships$ = this.store.select(ManageContractorsSelectors.getAllRelationships)
  getDistributor$ = this.store.select(ManageContractorsSelectors.getDistributor)
  getContractor$ = this.store.select(ManageContractorsSelectors.getContractor)
  isEditPopupVisible$ = this.store.select(ManageContractorsSelectors.isEditPopupVisible);
  editRelationShipData$ = this.store.select(ManageContractorsSelectors.getRelationShipData);
  uploadPriceData$ = this.store.select(ManageContractorsSelectors.getUploadPriceData);

  constructor(private readonly store: Store) { }

  openAssignPopUp = (assignPopupRequest: AssignPopupRequest) => this.store.dispatch(ManageContractorsActions.openAssignPopUp({ assignPopupRequest }));

  closeAssignPopUp = (assignPopupRequest: AssignPopupRequest) => this.store.dispatch(ManageContractorsActions.closeAssignPopUp({ assignPopupRequest }));

  openUploadPopUp = (uploadPopupRequest: UploadPopupRequest) => this.store.dispatch(ManageContractorsActions.openUploadPopUp({ uploadPopupRequest }));

  closeUploadPopUp = (uploadPopupRequest: UploadPopupRequest) => this.store.dispatch(ManageContractorsActions.closeUploadPopUp({ uploadPopupRequest }));

  openEditPopUp = (editPopupRequest : EditPopupRequest) => this.store.dispatch(ManageContractorsActions.openEditPopUp({editPopupRequest}));

  closeEditPopUp = (editPopupRequest : EditPopupRequest) => this.store.dispatch(ManageContractorsActions.closeEditPopUp({editPopupRequest}));

  loadAllRelationships(pageNumber = 1, pageSize = 100){this.store.dispatch(ManageContractorsActions.loadAllRelationships({pageNumber, pageSize}))
  }

  addDistributor(uri: string){this.store.dispatch(ManageContractorsActions.addDistributor({uri}))}
  addContractorr(uri: string){this.store.dispatch(ManageContractorsActions.addContractor({uri}))}

}
