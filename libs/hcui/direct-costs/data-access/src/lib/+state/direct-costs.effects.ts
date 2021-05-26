import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { DirectCostsFacade } from './direct-costs.facade';
import * as DirectCostsActions from './direct-costs.actions';
import { catchError, concatMap, map } from 'rxjs/operators';
import { of } from 'rxjs';
import { DirectCostsService } from '../services/direct-costs.service';

@Injectable()
export class DirectCostsEffects {
  constructor(
    private actions$: Actions<DirectCostsActions.DirectCostsActionsUnion>,
    private translocoService: TranslocoService,
    private directCostsService: DirectCostsService,
    private toastService: ToastService
  ) {}

  loadDirectCosts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DirectCostsActions.loadDirectCosts.type),
      concatMap((action) => {
        return this.directCostsService.getDirectCosts(action.contractId).pipe(
          map((directCosts) => {
            return DirectCostsActions.loadDirectCostsSuccess({ payload: directCosts });
          }),
          catchError((_) => {
            this.toastService.error(this.translocoService.translate('directCosts.failedLoadDirectCosts'));
            return of(DirectCostsActions.loadDirectCostsFailure());
          })
        );
      })
    )
  );

  saveDirectCost$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DirectCostsActions.saveDirectCost.type),
      concatMap((action) => {
        return this.directCostsService.saveDirectCost(action.directCost).pipe(
          map((directCost) => {
            return DirectCostsActions.saveDirectCostSuccess({ payload: directCost });
          }),
          catchError((_) => {
            this.toastService.error(this.translocoService.translate('directCosts.failedSaveDirectCost'));
            return of(DirectCostsActions.saveDirectCostFailure());
          })
        );
      })
    )
  );

  calculateTotalCost$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DirectCostsActions.calculateTotalCost.type),
      concatMap((action) => {
        return this.directCostsService.getTotalCost(action.quantity, action.cost).pipe(
          map((totalCost) => {
            return DirectCostsActions.calculateTotalCostSuccess({ payload: totalCost });
          }),
          catchError((_) => {
            return of(DirectCostsActions.resetTotalCost());
          })
        );
      })
    )
  );
}
