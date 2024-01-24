import { Injectable } from '@angular/core';
import { catchError, concatMap, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as DistributorManagementActions from './distributor-management.actions';
import { RelationshipStatus, Paginated, RelationshipResponse } from '@hcworkspace/shared/content/distributor/management/model';
import { ContractorIntegrationService } from '../services/contractor-integration.service';
import { RelationshipManagerService } from '../services/relationship-manager.service';
import { DistributorService } from '../services/distributor.service';

@Injectable()
export class DistributorManagementEffects {
  constructor(
    private actions$: Actions,
    private contractorIntegrationService: ContractorIntegrationService,
    private relationshipManagerService: RelationshipManagerService,
    private distributorService: DistributorService
    ) {}

  loadRelationships$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorManagementActions.loadRelationships),
      concatMap((action) =>
        this.relationshipManagerService.getRelationships(action.pageNumber, action.pageSize, action.status).pipe(
          map((relationships: Paginated<RelationshipResponse>) => {
            relationships.items = relationships.items.map((response: any) =>
              <RelationshipResponse>{
                ...response.relationship,
                erpVendorCode: response.erpVendorCode,
                status: this.mapStatus(response.relationship.status.replace(/\s/g, ''))
              });

            return DistributorManagementActions.loadRelationshipsSuccess({ relationships: relationships });
          }),
          catchError((error) => {
            return of(DistributorManagementActions.loadRelationshipsFailure({ errorMessage: error }));
          }
        )
      )
    )
  ));

  loadDistributor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorManagementActions.loadDistributor),
      concatMap((action) => {
        return this.distributorService.getDistributor(action.distributorId).pipe(
          map((distributor) => {
            return DistributorManagementActions.loadDistributorSuccess({ distributor: distributor });
          }),
          catchError((error) => {
            return of(DistributorManagementActions.loadDistributorFailure({ errorMessage: error }));
          })
        );
      })
    )
  );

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
    if (status.toLocaleLowerCase() === RelationshipStatus.AuthorizedForApproval.toLocaleLowerCase() ||
      status.toLocaleLowerCase() === RelationshipStatus.ContractorRequested.toLocaleLowerCase()||
      status.toLocaleLowerCase() === RelationshipStatus.SubmittedToDistributor.toLocaleLowerCase()) {
      return RelationshipStatus.Submitted;
    }
    return status;
  }
}
