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
  ))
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
