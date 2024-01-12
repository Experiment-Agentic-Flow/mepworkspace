import { Injectable } from '@angular/core';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as DistributorManagementActions from './distributor-management.actions';
import { DistributorManagementService } from '../services/distributor-management.service';
import { DistributorStatus, MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { ContractorIntegrationService } from '../services/contractor-integration.service';
import { RelationshipManagerService } from '../services/relationship-manager.service';

@Injectable()
export class DistributorManagementEffects {
  constructor(
    private actions$: Actions,
    private distributorManagementService: DistributorManagementService,
    private contractorIntegrationService: ContractorIntegrationService,
    private relationshipManagerService: RelationshipManagerService
    ) {}

  loadMyDistributors$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorManagementActions.loadMyDistributors),
      switchMap((action) =>
        this.distributorManagementService.getMyDistributors(action.pageNumber, action.pageSize).pipe(
          map((myDistributors: Paginated<MyDistributor>) => {
            myDistributors.items = myDistributors.items.map((myDistributor) =>
              <MyDistributor>{ ...myDistributor, status: this.mapStatus(myDistributor.status.replace(/\s/g, '')) });

            return DistributorManagementActions.loadMyDistributorsSuccess({ payload: myDistributors });
          }),
          catchError(() => {
            return of(DistributorManagementActions.loadMyDistributorsFailure());
          }
        )
      )
    )
  ));

  loadErpVendors$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorManagementActions.loadErpVendors),
      switchMap((action) => {
        return this.contractorIntegrationService.getErpVendors(action.pageNumber, action.pageSize).pipe(
          map((erpVendors) => {
            return DistributorManagementActions.loadErpVendorsSuccess({ erpVendors: erpVendors });
          }),
          catchError((error) => {
            return of(DistributorManagementActions.loadErpVendorsFailure({ errorMessage: error }));
          })
        )
      })
    )
  );

  updateRelationship$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorManagementActions.updateRelationship),
      switchMap((action) => {
        return this.relationshipManagerService.updateRelationship(action.relationshipId, action.operations).pipe(
          map((response) => {
            if(response.status === 204) {
              return DistributorManagementActions.updateRelationshipSuccess();
            }

            return DistributorManagementActions.updateRelationshipFailure({ errorMessage: response.body });
          }),
          catchError((error) => {
            return of(DistributorManagementActions.updateRelationshipFailure({ errorMessage: error }));
          })
        )
      })
    )
  );

  createRelationship$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorManagementActions.createRelationship),
      switchMap((action) => {
        return this.relationshipManagerService.createRelationship(action.createRelationshipRequest).pipe(
          map((relationshipId) => {
            return DistributorManagementActions.createRelationshipSuccess({ relationshipId });
          }),
          catchError((error) => {
            return of(DistributorManagementActions.createRelationshipFailure({ errorMessage: error }));
          })
        )
      })
    )
  );

  deleteRelationship$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorManagementActions.deleteRelationship),
      switchMap((action) => {
        return this.relationshipManagerService.deleteRelationship(action.relationshipId).pipe(
          map((response) => {
            if(response.status !== 204) {
              return DistributorManagementActions.deleteRelationshipFailure({ errorMessage: response.body });
            }

            return DistributorManagementActions.deleteRelationshipSuccess({ relationshipId: action.relationshipId });
          }),
          catchError((errorMessage) => {
            return of(DistributorManagementActions.deleteRelationshipFailure({ errorMessage }))
          })
        )
      })
    )
  );

  mapStatus(status: string): string {
    if (status.toLocaleLowerCase() === DistributorStatus.AuthorizedForApproval.toLocaleLowerCase() ||
      status.toLocaleLowerCase() === DistributorStatus.ContractorRequested.toLocaleLowerCase()||
      status.toLocaleLowerCase() === DistributorStatus.SubmittedToDistributor.toLocaleLowerCase()) {
      return DistributorStatus.Submitted;
    }
    return status;
  }
}
