import { ContractorResponse } from './../../../../model/src/lib/models/contractor-response.model';

import { Injectable } from '@angular/core';
import * as ManageContractorsActions from './manage-contractors.actions';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, switchMap } from 'rxjs/operators';
import { RelationshipManagerService } from '../services/relationship-manager.service';
import { Paginated } from 'libs/shared/content/distributor/management/model/src/lib/paginated.model';
import { forkJoin, of } from 'rxjs';
import { DistributorResponse, RelationshipResponse } from '@hcworkspace/sxui/manage-contractors/model';
import { DistributorService } from '../services/distributor.service';
import { ManageContractorsFacade } from './manage-contractors.facade';
import { distributorsFeatureRoutes } from '@hcworkspace/shared/content/distributor/management/feature';
import { ContractorService } from '../services/contractor.service';

@Injectable()
export class ManageContractorsEffects {

  distributors: DistributorResponse[];

  getAllRelationships$ = createEffect(() =>
  this.actions$.pipe(
    ofType(ManageContractorsActions.loadAllRelationships),
    switchMap((action) =>
      this.relationshipMangerService.getRelationships(action.pageNumber, action.pageSize).pipe(
        map((relationships: Paginated<RelationshipResponse>) => ManageContractorsActions.loadAllRelationshipsSuccess({ relationships })),
        catchError(() => {
          return of(ManageContractorsActions.loadAllRelationshipsFailure());
        })
      )
    )
  )
);

getDistributor$ = createEffect(() =>
  this.actions$.pipe(
    ofType(ManageContractorsActions.addDistributor),
    mergeMap((action) =>
      this.distributorService.getDistributor(action.uri).pipe(
        map((distributor: DistributorResponse) => ManageContractorsActions.addDistributorSuccess({ distributor  })),
        catchError(() => {
          return of(ManageContractorsActions.loadDistributorFailure());
        })
      )
    )
  )
);

getContractor$ = createEffect(() =>
  this.actions$.pipe(
    ofType(ManageContractorsActions.addContractor),
    mergeMap((action) =>
      this.contractorService.getContractor(action.uri).pipe(
        map((contractor: ContractorResponse) => ManageContractorsActions.addContractorSuccess({ contractor  })),
        catchError(() => {
          return of(ManageContractorsActions.loadDistributorFailure());
        })
      )
    )
  )
);


  constructor(private actions$: Actions, private relationshipMangerService: RelationshipManagerService,
    private distributorService: DistributorService,
    private contractorService: ContractorService) {}
}
