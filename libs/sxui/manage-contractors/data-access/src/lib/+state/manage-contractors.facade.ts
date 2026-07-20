import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import * as ManageContractorsActions from './manage-contractors.actions';
import * as ManageContractorsSelectors from './manage-contractors.selectors';
import {
  AssignPopupRequest,
  DistributorContactOperationsModel,
  DistributorUserModel,
  EditPopupRequest,
  UpdateRelationshipDetailsRequest,
  UploadPopupRequest,
} from '@hcworkspace/sxui/manage-contractors/model';
import { Actions, ofType } from '@ngrx/effects';

@Injectable()
export class ManageContractorsFacade {
  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  isAssignPopupVisible$ = this.store.select(ManageContractorsSelectors.isAssignPopupVisible);
  assignPopupData$ = this.store.select(ManageContractorsSelectors.getAssignPopupData);
  isUploadPopupVisible$ = this.store.select(ManageContractorsSelectors.isUploadPopupVisible);
  getAllRelationships$ = this.store.select(ManageContractorsSelectors.getAllRelationships);
  getContractorDetails$ = this.store.select(ManageContractorsSelectors.getContractorDetails);
  getDistributorBranches$ = this.store.select(ManageContractorsSelectors.getDistributorBranches);
  getPriceColumns$ = this.store.select(ManageContractorsSelectors.getPriceColumns);
  getDistributorUsers$ = this.store.select(ManageContractorsSelectors.getDistributorUsers);
  getDistributorContacts$ = this.store.select(ManageContractorsSelectors.getDistributorContacts);
  isEditPopupVisible$ = this.store.select(ManageContractorsSelectors.isEditPopupVisible);
  editRelationshipData$ = this.store.select(ManageContractorsSelectors.getRelationshipData);
  uploadPriceData$ = this.store.select(ManageContractorsSelectors.getUploadPriceData);

  isUpdatedRelationshipDetailsSuccess$ = this.actions$.pipe(
    ofType(ManageContractorsActions.updatedRelationshipDetailsSuccess)
  );
  isUpdatedRelationshipDetailsFailure$ = this.actions$.pipe(
    ofType(ManageContractorsActions.updatedRelationshipDetailsFailure)
  );
  isLoadDistributorUsersFailure$ = this.actions$.pipe(ofType(ManageContractorsActions.loadDistributorUsersFailure));
  isLoadDistributorContactsSuccess$ = this.actions$.pipe(
    ofType(ManageContractorsActions.loadDistributorContactsSuccess)
  );
  isLoadDistributorContactFailure$ = this.actions$.pipe(
    ofType(ManageContractorsActions.loadDistributorContactsFailure)
  );
  isUpdateDistributorContactsSuccess$ = this.actions$.pipe(
    ofType(ManageContractorsActions.updateDistributorContactsSuccess)
  );
  isUpdateDistributorContactsFailure$ = this.actions$.pipe(
    ofType(ManageContractorsActions.updateDistributorContactsFailure)
  );
  isUpdateDistributorContactSuccess$ = this.actions$.pipe(
    ofType(ManageContractorsActions.updateDistributorContactSuccess)
  );
  isDeleteDistributorContactSuccess$ = this.actions$.pipe(
    ofType(ManageContractorsActions.deleteDistributorContactSuccess)
  );
  isDeleteDistributorContactFailure$ = this.actions$.pipe(
    ofType(ManageContractorsActions.deleteDistributorContactFailure)
  );

  constructor(
    private readonly store: Store,
    protected actions$: Actions
  ) {}

  openAssignPopUp = (assignPopupRequest: AssignPopupRequest) =>
    this.store.dispatch(ManageContractorsActions.openAssignPopUp({ assignPopupRequest }));

  closeAssignPopUp = (assignPopupRequest: AssignPopupRequest) =>
    this.store.dispatch(ManageContractorsActions.closeAssignPopUp({ assignPopupRequest }));

  openUploadPopUp = (uploadPopupRequest: UploadPopupRequest) =>
    this.store.dispatch(ManageContractorsActions.openUploadPopUp({ uploadPopupRequest }));

  closeUploadPopUp = (uploadPopupRequest: UploadPopupRequest) =>
    this.store.dispatch(ManageContractorsActions.closeUploadPopUp({ uploadPopupRequest }));

  openEditPopUp = (editPopupRequest: EditPopupRequest) =>
    this.store.dispatch(ManageContractorsActions.openEditPopUp({ editPopupRequest }));

  closeEditPopUp = (editPopupRequest: EditPopupRequest) =>
    this.store.dispatch(ManageContractorsActions.closeEditPopUp({ editPopupRequest }));

  loadAllRelationships(pageNumber: number, distributorIds: string[], pageSize?: number) {
    this.store.dispatch(ManageContractorsActions.loadAllRelationships({ pageNumber, pageSize, distributorIds }));
  }

  loadDistributorBranches(pageNumber: number, pageSize?: number) {
    this.store.dispatch(ManageContractorsActions.loadDistributorBranches({ pageNumber, pageSize }));
  }

  loadPriceColumns(pageNumber: number, pageSize?: number) {
    this.store.dispatch(ManageContractorsActions.loadPriceColumns({ pageNumber, pageSize }));
  }

  loadContractorDetails(contractorIds: string[]) {
    this.store.dispatch(ManageContractorsActions.loadContractorDetails({ contractorIds }));
  }

  loadDistributorUsers(pageNumber: number, pageSize: number) {
    this.store.dispatch(ManageContractorsActions.loadDistributorUsers({ pageNumber, pageSize }));
  }

  loadDistributorContacts(pageNumber: number, pageSize: number, relationshipId: string) {
    this.store.dispatch(ManageContractorsActions.loadDistributorContacts({ pageNumber, pageSize, relationshipId }));
  }

  updateRelationshipDetails(relationshipId: string, relationshipDetails: UpdateRelationshipDetailsRequest[]) {
    this.store.dispatch(
      ManageContractorsActions.updatedRelationshipDetails({
        relationshipId,
        operations: relationshipDetails,
      })
    );
  }

  updateDistributorContacts(contact: DistributorUserModel, relationshipId: string) {
    this.store.dispatch(ManageContractorsActions.updateDistributorContacts({ contact, relationshipId }));
  }

  updateDistributorContact(settings: { contactId: string; operation: DistributorContactOperationsModel }[]) {
    this.store.dispatch(ManageContractorsActions.updateDistributorContact({ updatedSettings: settings }));
  }

  deleteDistributorContact(contactIds: string[]) {
    this.store.dispatch(ManageContractorsActions.deleteDistributorContact({ contactIds }));
  }

  clearEditRelationshipPriceColumnData() {
    this.store.dispatch(ManageContractorsActions.clearEditRelationshipPriceColumnData());
  }

  resetDistributorContactsData(): void {
    this.store.dispatch(ManageContractorsActions.resetDistributorContactsData());
  }

  resetContractorsGridData(): void {
    this.store.dispatch(ManageContractorsActions.resetContractorsGridData());
  }
}
