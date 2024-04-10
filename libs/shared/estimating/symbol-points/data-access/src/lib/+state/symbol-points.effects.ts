import { Injectable } from '@angular/core';
import {
  CompanySymbolPointsIds,
  DefaultSymbolPointIds,
  SymbolPointIds,
  SymbolPointResponse,
  SymbolPoints,
} from '@hcworkspace/shared/estimating/symbol-points/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { SymbolPointsService } from '../services/symbol-points.service';
import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsFacade } from './symbol-points.facade';

@Injectable()
export class SymbolPointsEffects {
  loadSymbolPoints$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.loadSymbolPoints),
      switchMap(() => {
        return this.symbolPointsService.getAllIds().pipe(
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
        return this.symbolPointsService.getSelectedSymbolPointsIds().pipe(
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

  loadCompanySelectedSymbolPoints$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.loadCompanySelectedSymbolPointIds),
      switchMap(() => {
        return this.symbolPointsService.getCompanySelectedSymbolPointsIds().pipe(
          map((response: CompanySymbolPointsIds) =>
            SymbolPointsActions.loadCompanySelectedSymbolPointIdsSuccess({
              chosenDefaultSymbolPointIds: response.data.chosenDefaultSymbolPointIds,
              chosenSymbolPointIds: response.data.chosenSymbolPointIds,
            })
          ),
          catchError(() => {
            return of(SymbolPointsActions.loadCompanySelectedSymbolPointIdsFailure());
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
            this.toastService.success(this.translocoService.translate('symbolPoints.symbolPointsUpdated'));
            return SymbolPointsActions.loadUpdatedSymbolPointIdsSuccess({
              payload: updatedSymbolPoints.data.chosenSymbolPointIds,
            });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('symbolPoints.symbolPointsCouldNotBeUpdated'));
            return of(SymbolPointsActions.loadUpdatedSymbolPointIdsFailure());
          })
        );
      })
    )
  );

  saveCompanySelectedSymbolPointIds$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.saveCompanySelectedSymbolPointIds),
      switchMap((action) => {
        return this.symbolPointsService
          .saveCompanySelectedSymbolPointIds(action.chosenSymbolPointIds, action.areDefaultSymbolPointIds)
          .pipe(
            map((savedCompanySymbolPointIds: CompanySymbolPointsIds) => {
              this.toastService.success(this.translocoService.translate('symbolPoints.symbolPointsUpdated'));
              return SymbolPointsActions.saveCompanySelectedSymbolPointIdsSuccess(savedCompanySymbolPointIds.data);
            }),
            catchError(() => {
              this.toastService.error(this.translocoService.translate('symbolPoints.symbolPointsCouldNotBeUpdated'));
              return of(SymbolPointsActions.saveCompanySelectedSymbolPointIdsFailure());
            })
          );
      })
    )
  );

  createCustomSymbolPoint$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.createCustomCompanySymbolPoint),
      switchMap((payload) => {
        return this.symbolPointsService.createCompanySymbolPoint(payload.name, payload.svgSymbolContent).pipe(
          map((symbolPointResponse: SymbolPointResponse) => {
            this.toastService.success(this.translocoService.translate('symbolPoints.customSymbolPointCreated'));
            return SymbolPointsActions.createCustomCompanySymbolPointSuccess({ symbolPoint: symbolPointResponse.data });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('symbolPoints.customSymbolPointCreationFailed'));
            return of(SymbolPointsActions.createCustomCompanySymbolPointFailure());
          })
        );
      })
    )
  );

  //save selected custom company symbol point after creating with success
  saveSelectedCustomCompanySymbolPointAfterCreating$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.createCustomCompanySymbolPointSuccess),
      withLatestFrom(this.symbolPointsFacade.selectedCompanySymbolPointIds$),
      switchMap(([action, selectedCompanySymbolPointIds]) => {
        const newSelectedCompanySymbolPointIds = [...selectedCompanySymbolPointIds, action.symbolPoint.id];

        return this.symbolPointsService.saveCompanySelectedSymbolPointIds(newSelectedCompanySymbolPointIds, false).pipe(
          map((savedCompanySymbolPointIds: CompanySymbolPointsIds) => {
            return SymbolPointsActions.saveCompanySelectedSymbolPointIdsSuccess(savedCompanySymbolPointIds.data);
          }),
          catchError(() => {
            return of(SymbolPointsActions.saveCompanySelectedSymbolPointIdsFailure());
          })
        );
      })
    )
  );

  constructor(
    private actions$: Actions,
    private symbolPointsFacade: SymbolPointsFacade,
    private symbolPointsService: SymbolPointsService,
    private translocoService: TranslocoService,
    private toastService: ToastService
  ) {}
}
