import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import * as SymbolPointsActions from './symbol-points.actions';
import { of } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { SymbolPointsService } from '../services/symbol-points.service';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import {
  DefaultSymbolPointIds,
  SymbolPointIds,
  SymbolPoints,
} from '@hcworkspace/shared/estimating/symbol-points/model';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class SymbolPointsEffects {
  loadSymbolPoints$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.loadSymbolPoints),
      switchMap(() => {
        return this.symbolPointsService.getDefaultIds().pipe(
          switchMap((IdsResponse: DefaultSymbolPointIds) => {
            return this.symbolPointsService.getByIds(IdsResponse.data).pipe(
              map((response: SymbolPoints) => SymbolPointsActions.loadSymbolPointsSuccess({ payload: response.data })),
              catchError(() => of(SymbolPointsActions.loadSymbolPointsFailure()))
            );
          }),
          catchError(() => of(SymbolPointsActions.loadSymbolPointsFailure()))
        );
      })
    )
  );

  loadSelectedSymbolPoints$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.loadSelectedSymbolPointIds),
      switchMap(() => {
        return this.symbolPointsService.getSelectedSymbolPoints().pipe(
          map((response: SymbolPointIds) =>
            SymbolPointsActions.loadSelectedSymbolPointIdsSuccess({ payload: response.data.chosenSymbolPointIds })
          ),
          catchError(() => {
            return of(SymbolPointsActions.loadSelectedSymbolPointIdsFailure());
          })
        );
      })
    )
  );

  // update symbol points
  saveSymbolPoints$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.loadUpdatedSymbolPointIds),
      switchMap((action) => {
        return this.symbolPointsService.saveSelectedSymbolPoints(action.payload).pipe(
          map((updatedSymbolPoints: SymbolPointIds) => {
            this.toastService.success(this.translocoService.translate('settings.symbolPoints.symbolPointsUpdated'));
            return SymbolPointsActions.loadUpdatedSymbolPointIdsSuccess({
              payload: updatedSymbolPoints.data.chosenSymbolPointIds,
            });
          }),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('settings.symbolPoints.symbolPointsCouldNotBeUpdated')
            );
            return of(SymbolPointsActions.loadUpdatedSymbolPointIdsFailure());
          })
        );
      })
    )
  );
  constructor(
    private actions$: Actions,
    private toastService: ToastService,
    private symbolPointsService: SymbolPointsService,
    private translocoService: TranslocoService
  ) {}
}
