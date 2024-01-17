import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { DistributorManagementPartialState } from './distributor-management.reducer';
import { distributorManagementQuery } from './distributor-management.selectors';
import * as DistributorManagementActions from './distributor-management.actions';
import { Actions, ofType } from '@ngrx/effects';
import { CreateRelationshipRequest, UpdateRelationshipRequest } from '@hcworkspace/shared/content/distributor/management/model';

@Injectable()
export class DistributorManagementFacade {
  relationships$ = this.store.select(distributorManagementQuery.getRelationships);
  distributor$ = this.store.select(distributorManagementQuery.getDistributor);
  erpVendors$ = this.store.select(distributorManagementQuery.getErpVendors);
  selectedRelationshipId$ = this.store.select(distributorManagementQuery.getSelectedRelationshipId);

  isCreatedRelationshipSuccess$ = this.actions$.pipe(ofType(DistributorManagementActions.createRelationshipSuccess));
  isCreatedRelationshipFailure$ = this.actions$.pipe(ofType(DistributorManagementActions.createRelationshipFailure));
  isUpdatedRelationshipSuccess$ = this.actions$.pipe(ofType(DistributorManagementActions.updateRelationshipSuccess));
  isUpdatedRelationshipFailure$ = this.actions$.pipe(ofType(DistributorManagementActions.updateRelationshipFailure));
  isDeletedRelationshipSuccess$ = this.actions$.pipe(ofType(DistributorManagementActions.deleteRelationshipSuccess));
  isDeletedRelationshipFailure$ = this.actions$.pipe(ofType(DistributorManagementActions.deleteRelationshipFailure));

  constructor(private store: Store<DistributorManagementPartialState>, protected actions$: Actions) {}

  loadRelationships(pageNumber = 1, pageSize= 100, status = '',) {
    this.store.dispatch(DistributorManagementActions.loadRelationships({ pageNumber, pageSize, status }));
  }

  loadDistributor(distributorId: string) {
    this.store.dispatch(DistributorManagementActions.loadDistributor({ distributorId }));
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

  selectedRelationshipId(selectedRelationshipId: string) {
    this.store.dispatch(DistributorManagementActions.selectedRelationshipId({ selectedRelationshipId }));
  }

  deleteRelationship(relationshipId: string) {
    this.store.dispatch(DistributorManagementActions.deleteRelationship({ relationshipId: relationshipId }));
  }
}
