import { Injectable } from '@angular/core';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as DistributorManagementActions from './distributor-management.actions';
import { DistributorManagementService } from '../services/distributor-management.service';
import {
  Distributor,
  DistributorStatus,
  MyDistributor,
} from '@hcworkspace/shared/content/distributor/management/model';

@Injectable()
export class DistributorManagementEffects {
  constructor(private actions$: Actions, private distributorManagementService: DistributorManagementService) {}

  loadMyDistributors$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorManagementActions.loadMyDistributors, DistributorManagementActions.reloadMyDistributors),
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

  mapStatus(status: string): string {
    if (status === DistributorStatus.AuthorizedForApproval || status === DistributorStatus.ContractorRequested) {
      return DistributorStatus.Submitted;
    }
    return status;
  }
}
