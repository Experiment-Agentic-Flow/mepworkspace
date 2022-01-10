import { Injectable } from '@angular/core';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as DistributorManagementActions from './distributor-management.actions';
import { DistributorManagementService } from '../distributor-management.service';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

@Injectable()
export class DistributorManagementEffects {
  constructor(private actions$: Actions, private distributorManagementService: DistributorManagementService) {}

  loadMyDistributors$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorManagementActions.loadMyDistributors),
      switchMap((_) =>
        this.distributorManagementService.getMyDistributors().pipe(
          map((myDistributors: Distributor[]) =>
            DistributorManagementActions.loadMyDistributorsSuccess({ payload: myDistributors })
          ),
          catchError(() => {
            return of(DistributorManagementActions.loadMyDistributorsFailure());
          })
        )
      )
    )
  );

  searchDistributors$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorManagementActions.searchDistributors),
      switchMap((action) =>
        this.distributorManagementService
          .searchDistributors(action.payload.zipCode, action.payload.distance, action.payload.industryTypes)
          .pipe(
            map((distributors: Distributor[]) =>
              DistributorManagementActions.searchDistributorsSuccess({
                payload: distributors.map((distributor) => <Distributor>{ ...distributor, status: 'Available' }),
              })
            ),
            catchError(() => {
              return of(DistributorManagementActions.searchDistributorsFailure());
            })
          )
      )
    )
  );

  deleteDistributor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorManagementActions.deleteDistributor),
      switchMap((action) =>
        this.distributorManagementService.deleteDistributor(action.payload).pipe(
          map((_) => DistributorManagementActions.deleteDistributorSuccess({ payload: action.payload })),
          catchError(() => {
            return of(DistributorManagementActions.deleteDistributorFailure());
          })
        )
      )
    )
  );

  submitConnectionRequest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorManagementActions.submitConnectionRequest),
      switchMap((action) =>
        this.distributorManagementService
          .submitConnectionRequest(
            action.payload.distributor,
            action.payload.accountNumber,
            action.payload.distributorMessage
          )
          .pipe(
            map((distributor: Distributor) =>
              DistributorManagementActions.submitConnectionRequestSuccess({
                payload: { distributor: distributor, accountNumber: action.payload.accountNumber },
              })
            ),
            catchError(() => {
              return of(DistributorManagementActions.submitConnectionRequestFailure());
            })
          )
      )
    )
  );
}
