import { Injectable } from '@angular/core';
import * as ManageContractorsActions from './manage-contractors.actions';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, switchMap } from 'rxjs/operators';
import { RelationshipManagerService } from '../services/relationship-manager.service';
import { Paginated } from 'libs/shared/content/distributor/management/model/src/lib/paginated.model';
import {
  BatchResponse,
  ContactResponseItem,
  DistributorResponse,
  Price,
  Relationship
} from '@hcworkspace/sxui/manage-contractors/model';
import { DistributorService } from '../services/distributor.service';
import { ContractorService } from '../services/contractor.service';
import { of } from 'rxjs';

const mockPriceColumns = {
  items: [{ id: 100, name: '100' }],
  itemCount: 1,
  totalPages: 1,
  totalItems: 1,
  pageNumber: 1,
  pageSize: 100
} as Paginated<Price>;

@Injectable()
export class ManageContractorsEffects {

  getAllRelationships$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.loadAllRelationships),
      switchMap((action) =>
        this.relationshipMangerService.getRelationships(action.pageNumber, action.pageSize, action.distributorIds).pipe(
          map((relationships: Paginated<Relationship>) => ManageContractorsActions.loadAllRelationshipsSuccess({ relationships })),
          catchError(() => {
            return of(ManageContractorsActions.loadAllRelationshipsFailure());
          })
        )
      )
    )
  );

  getContractorDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.loadContractorDetails),
      mergeMap((action) =>
        this.contractorService.getContractorDetails(action.contractorIds).pipe(
          map((contractorDetails: BatchResponse<ContactResponseItem>) => ManageContractorsActions.loadContractorDetailsSuccess({ contractorDetails })),
          catchError(() => {
            return of(ManageContractorsActions.loadContractorDetailsFailure());
          })
        )
      )
    )
  );

  getDistributorBranches$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.loadDistributorBranches),
      mergeMap((action) =>
        this.distributorService.getBranches(action.pageNumber, action.pageSize).pipe(
          map((distributorBranches: Paginated<DistributorResponse>) => ManageContractorsActions.loadDistributorBranchesSuccess({ distributorBranches })),
          catchError(() => {
            return of(ManageContractorsActions.loadDistributorBranchesFailure());
          })
        )
      )
    )
  );

  triggerLoadGetPrices$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.openEditPopUp),
      map(() => ManageContractorsActions.loadPriceColumns({ pageNumber: 1, pageSize: 100 })
      )
    )
  );

  getPriceColumns$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.loadPriceColumns),
      mergeMap((action) =>
        this.distributorService.getPriceColumns(action.pageNumber, action.pageSize).pipe(
          map((response) => {
            if (response.status === 204) {
              ManageContractorsActions.loadPriceColumnsSuccess({ priceColumns: mockPriceColumns });
            }

            return ManageContractorsActions.loadPriceColumnsSuccess({ priceColumns: mockPriceColumns });
          }),
          catchError(() => {
            return of(ManageContractorsActions.loadPriceColumnsFailure());
          })
        )
      )
    )
  );

  updateRelationshipDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.updatedRelationshipDetails),
      mergeMap((action) => {
          return this.relationshipMangerService.updateRelationship(action.relationshipId, action.operations).pipe(
            map((response) => {
              if (response.status === 204) {
                return ManageContractorsActions.updatedRelationshipDetailsSuccess();
              }

              return ManageContractorsActions.updatedRelationshipDetailsFailure();
            }),
            catchError(() => {
              return of(ManageContractorsActions.updatedRelationshipDetailsFailure());
            })
          );
        }
      ))
  );


  constructor(private actions$: Actions, private relationshipMangerService: RelationshipManagerService,
              private distributorService: DistributorService,
              private contractorService: ContractorService) {
  }
}
