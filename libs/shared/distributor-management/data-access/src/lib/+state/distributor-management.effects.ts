import { Injectable } from '@angular/core';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';

import * as DistributorManagementActions from './distributor-management.actions';
import { Distributor } from '../models/distributor';
import { DistributorManagementService } from '../distributor-management.service';

@Injectable()
export class DistributorManagementEffects {
  constructor(
    private actions$: Actions,
    private distributorManagementService: DistributorManagementService,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) {}

  loadMyDistributors$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorManagementActions.MyDistributorsActionTypes.LoadMyDistributors),
      switchMap((_) =>
        this.distributorManagementService.getMyDistributors().pipe(
          map((myDistributors: Distributor[]) =>
            DistributorManagementActions.loadMyDistributorsSuccess({ payload: myDistributors })
          ),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('distributorManangement.failedLoadMyDistributors')); //!MW!: Need translation
            return of(DistributorManagementActions.loadMyDistributorsFailure());
          })
        )
      )
    )
  );
}
