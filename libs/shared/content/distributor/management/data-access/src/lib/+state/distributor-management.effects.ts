import { Injectable } from '@angular/core';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as DistributorManagementActions from './distributor-management.actions';
import { DistributorManagementService } from '../services/distributor-management.service';
import { DistributorStatus, MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';

@Injectable()
export class DistributorManagementEffects {
  constructor(private actions$: Actions, private distributorManagementService: DistributorManagementService) {}

  loadMyDistributors$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorManagementActions.loadMyDistributors),
      switchMap((_) =>
        this.distributorManagementService.getMyDistributors().pipe(
          map((myDistributors: MyDistributor[]) =>
            myDistributors.map(
              (myDistributor) =>
                <MyDistributor>{ ...myDistributor, status: this.mapStatus(myDistributor.status.replace(/\s/g, '')) }
            )
          ),
          map((myDistributors: MyDistributor[]) =>
            DistributorManagementActions.loadMyDistributorsSuccess({ payload: myDistributors })
          ),
          catchError(() => {
            return of(DistributorManagementActions.loadMyDistributorsFailure());
          })
        )
      )
    )
  );

  deleteDistributor$ = createEffect(() =>
  this.actions$.pipe(
    ofType(DistributorManagementActions.projectDistributorDeleted),
    switchMap(action => {
      return this.distributorManagementService.deleteDistributor(action.relationshipId).pipe(
        map(() => DistributorManagementActions.projectDistributorDeleteSuccess({relationshipId :action.relationshipId})),
        catchError(() => {
          return of(DistributorManagementActions.projectDistributorDeleteFailure());
        })
      );
    })
  )
);


  mapStatus(status: string): string {
    if (status === DistributorStatus.AuthorizedForApproval || status === DistributorStatus.ContractorRequested) {
      return DistributorStatus.Submitted;
    }
    return status;
  }
}
