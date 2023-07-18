import { ContractorResponse } from './../../../../model/src/lib/models/contractor-response.model';

import { Injectable } from '@angular/core';
import * as ManageContractorsActions from './manage-contractors.actions';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, switchMap } from 'rxjs/operators';
import { RelationshipManagerService } from '../services/relationship-manager.service';
import { Paginated } from 'libs/shared/content/distributor/management/model/src/lib/paginated.model';
import { BatchResponse, ContactResponse, ContactResponseItem, DistributorResponse, Relationship } from '@hcworkspace/sxui/manage-contractors/model';
import { DistributorService } from '../services/distributor.service';
import { ContractorService } from '../services/contractor.service';
import { of } from 'rxjs';

@Injectable()
export class ManageContractorsEffects {

  distributors: DistributorResponse[];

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
    ofType(ManageContractorsActions.addContractorDetails),
    mergeMap((action) =>
      this.contractorService.getContractorDetails(action.contractorIds).pipe(
        map((contractorDetails: BatchResponse<ContactResponseItem>) => ManageContractorsActions.addContractorDetailsSuccess({ contractorDetails })),
        catchError(() => {
          return of(ManageContractorsActions.loadAllRelationshipsFailure());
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
        map((distributorBranches: Paginated<DistributorResponse>) => ManageContractorsActions.loadDistributorBranchesSuccess({ distributorBranches  })),
        catchError(() => {
          return of(ManageContractorsActions.loadDistributorBranchesFailure());
        })
      )
    )
  )
);


  constructor(private actions$: Actions, private relationshipMangerService: RelationshipManagerService,
    private distributorService: DistributorService,
    private contractorService: ContractorService) {}
}
