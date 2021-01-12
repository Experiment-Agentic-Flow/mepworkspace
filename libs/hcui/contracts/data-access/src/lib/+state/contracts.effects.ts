import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ContractsActions from './contracts.actions';
import { catchError, map, switchMap } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { ContractsService } from '../services/contracts.service';
import { Contract } from '../models/contract';

@Injectable()
export class ContractsEffects {
  constructor(
    private actions$: Actions,
    private contractsService: ContractsService,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) {}

  loadContracts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContractsActions.loadContracts),
      switchMap(_ => {
        return this.contractsService.getContracts().pipe(
          map((contracts: Contract[]) => ContractsActions.loadContractsSuccess({ payload: contracts })),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('contracts.failedLoadContracts'));
            return of(ContractsActions.loadContractsFailure());
          })
        );
      })
    )
  );
}
