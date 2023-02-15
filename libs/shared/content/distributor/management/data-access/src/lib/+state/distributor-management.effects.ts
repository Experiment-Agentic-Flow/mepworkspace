import { Injectable } from '@angular/core';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as DistributorManagementActions from './distributor-management.actions';
import { DistributorManagementService } from '../services/distributor-management.service';
import { DistributorStatus, MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';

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

  loadDistributors$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorManagementActions.loadDistributors),
      switchMap((action) =>
        this.distributorManagementService.getDistributors(action.pageNumber, action.pageSize).pipe(
          map((myDistributors: Paginated<MyDistributor>) =>
            DistributorManagementActions.loadDistributorsSuccess({ payload: myDistributors })
          ),
          catchError(() => {
            return of(DistributorManagementActions.loadDistributorsFailure());
          })
        )
      )
    )
  );

  mapStatus(status: string): string {
    if (status.toLocaleLowerCase() === DistributorStatus.AuthorizedForApproval.toLocaleLowerCase() || status.toLocaleLowerCase() === DistributorStatus.ContractorRequested.toLocaleLowerCase()) {
      return DistributorStatus.Submitted;
    }
    return status;
  }
}
