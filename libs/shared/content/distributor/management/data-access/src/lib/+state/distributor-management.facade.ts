import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { DistributorManagementPartialState } from './distributor-management.reducer';
import { distributorManagementQuery } from './distributor-management.selectors';
import * as DistributorManagementActions from './distributor-management.actions';
import { Actions, ofType } from '@ngrx/effects';
import {
  CreateContactRequest,
  CreateRelationshipRequest,
  UpdateRelationshipRequest,
} from '@hcworkspace/shared/content/distributor/management/model';

@Injectable()
export class DistributorManagementFacade {
  relationships$ = this.store.select(distributorManagementQuery.getRelationships);
  erpVendors$ = this.store.select(distributorManagementQuery.getErpVendors);
  contacts$ = this.store.select(distributorManagementQuery.getContacts);
  selectedRelationship$ = this.store.select(distributorManagementQuery.getSelectedRelationship);

  isLoadedRelationshipFailure$ = this.actions$.pipe(ofType(DistributorManagementActions.loadRelationshipsFailure));
  isCreatedRelationshipSuccess$ = this.actions$.pipe(ofType(DistributorManagementActions.createRelationshipSuccess));
  isCreatedRelationshipFailure$ = this.actions$.pipe(ofType(DistributorManagementActions.createRelationshipFailure));
  isUpdatedRelationshipSuccess$ = this.actions$.pipe(ofType(DistributorManagementActions.updateRelationshipSuccess));
  isUpdatedRelationshipFailure$ = this.actions$.pipe(ofType(DistributorManagementActions.updateRelationshipFailure));
  isDeletedRelationshipSuccess$ = this.actions$.pipe(ofType(DistributorManagementActions.deleteRelationshipSuccess));
  isDeletedRelationshipFailure$ = this.actions$.pipe(ofType(DistributorManagementActions.deleteRelationshipFailure));

  isLoadContactsFailure$ = this.actions$.pipe(ofType(DistributorManagementActions.loadContactsFailure));
  isCreatedContactSuccess$ = this.actions$.pipe(ofType(DistributorManagementActions.createContactSuccess));
  isCreatedContactFailure$ = this.actions$.pipe(ofType(DistributorManagementActions.createContactFailure));
  isDeletedContactSuccess$ = this.actions$.pipe(ofType(DistributorManagementActions.deleteContactSuccess));
  isDeletedContactFailure$ = this.actions$.pipe(ofType(DistributorManagementActions.deleteContactFailure));

  constructor(
    private store: Store<DistributorManagementPartialState>,
    protected actions$: Actions
  ) {}

  loadRelationships(pageNumber = 1, pageSize = 100, status = '') {
    this.store.dispatch(DistributorManagementActions.loadRelationships({ pageNumber, pageSize, status }));
  }

  loadErpVendors(pageNumber = 1, pageSize = 100) {
    this.store.dispatch(DistributorManagementActions.loadErpVendors({ pageNumber, pageSize }));
  }

  updateRelationship(relationshipId: string, operations: UpdateRelationshipRequest[]) {
    this.store.dispatch(DistributorManagementActions.updateRelationship({ relationshipId, operations }));
  }

  createRelationship(createRelationshipRequest: CreateRelationshipRequest) {
    this.store.dispatch(DistributorManagementActions.createRelationship({ createRelationshipRequest }));
  }

  selectedRelationship(selectedRelationship: any) {
    this.store.dispatch(DistributorManagementActions.selectedRelationship({ selectedRelationship }));
  }

  deleteRelationship(relationshipId: string) {
    this.store.dispatch(DistributorManagementActions.deleteRelationship({ relationshipId: relationshipId }));
  }

  loadContacts(pageNumber = 1, pageSize = 100, distributorId = '') {
    this.store.dispatch(DistributorManagementActions.loadContacts({ pageNumber, pageSize, distributorId }));
  }

  createContact(createContactRequest: CreateContactRequest) {
    this.store.dispatch(DistributorManagementActions.createContact({ createContactRequest }));
  }

  deleteContact(contactId: string) {
    this.store.dispatch(DistributorManagementActions.deleteContact({ contactId: contactId }));
  }
}
