import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, debounceTime, filter, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { SymbolPointsService } from '../services/symbol-points.service';
import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsFacade } from './symbol-points.facade';
import { SymbolPointsState } from './symbol-points.reducer';

@Injectable()
export class SymbolPointsEffects {
  loadSymbolPoints$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.loadSymbolPoints),
      switchMap(() => {
        return this.symbolPointsService.getAllIds().pipe(
          filter((idsResponse) => idsResponse.data && idsResponse.data.length > 0),
          switchMap((idsResponse) => {
            return this.symbolPointsService.getByIds(idsResponse.data).pipe(
              map((response) => SymbolPointsActions.loadSymbolPointsSuccess({ payload: response.data })),
              catchError(() => of(SymbolPointsActions.loadSymbolPointsFailure()))
            );
          }),
          catchError(() => of(SymbolPointsActions.loadSymbolPointsFailure()))
        );
      })
    )
  );

  loadCompanySelectedSymbolPoints$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.loadCompanySettings),
      switchMap(() => {
        return this.symbolPointsService.getCompanySettings().pipe(
          map((response) =>
            SymbolPointsActions.loadCompanySettingsSuccess({
              chosenDefaultSymbolPointIds: response.data.chosenDefaultSymbolPointIds,
              chosenSymbolPointIds: response.data.chosenSymbolPointIds,
            })
          ),
          catchError(() => {
            return of(SymbolPointsActions.loadCompanySettingsFailure());
          })
        );
      })
    )
  );

  /**
   * Save company settings as found in state. It is expected that the code that dispatches this action has already
   * updated the state (optimistically).
   */
  saveCompanySettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.saveCompanySettings),
      debounceTime(4000),
      withLatestFrom(
        this.symbolPointsFacade.selectedDefaultSymbolPointIds$,
        this.symbolPointsFacade.selectedCompanySymbolPointIds$
      ),
      switchMap(([_action, chosenDefaultSymbolPointIds, chosenSymbolPointIds]) => {
        return this.symbolPointsService
          .saveCompanySettings({
            chosenDefaultSymbolPointIds,
            chosenSymbolPointIds,
          })
          .pipe(
            map(() => {
              return SymbolPointsActions.saveCompanySettingsSuccess();
            }),
            catchError(() => {
              this.toastService.error(this.translocoService.translate('symbolPoints.symbolPointsCouldNotBeUpdated'));
              return of(SymbolPointsActions.saveCompanySettingsFailure());
            })
          );
      })
    )
  );

  reloadCompanySettingsOnSaveFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.saveCompanySettingsFailure),
      map(() => SymbolPointsActions.loadCompanySettings())
    )
  );

  toggleCompanySelectedSymbolPoint$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.toggleCompanySelectedSymbolPoint),
      map(() => SymbolPointsActions.saveCompanySettings())
    )
  );

  createCustomSymbolPoint$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.createCustomCompanySymbolPoint),
      switchMap((payload) => {
        return this.symbolPointsService.createCompanySymbolPoint(payload.name, payload.svgSymbolContent).pipe(
          map((symbolPointResponse) => {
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

  saveSelectedCustomCompanySymbolPointAfterCreating$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.createCustomCompanySymbolPointSuccess),
      withLatestFrom(this.symbolPointsFacade.selectedCompanySymbolPointIds$),
      map(() => SymbolPointsActions.saveCompanySettings())
    )
  );

  deleteCompanySymbolPoints$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.deleteCompanySymbolPoints),
      switchMap((action) => {
        return this.symbolPointsService.deleteSymbolPoints(action.symbolPointIds).pipe(
          map((deleteResponse) => {
            if (deleteResponse.data) {
              return SymbolPointsActions.deleteCompanySymbolPointsSuccess({ symbolPointIds: action.symbolPointIds });
            } else {
              return SymbolPointsActions.deleteCompanySymbolPointsFailure();
            }
          }),
          catchError((error) => {
            return of(SymbolPointsActions.deleteCompanySymbolPointsFailure());
          })
        );
      })
    )
  );

  updateCustomSymbolPoint$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.updateCustomCompanySymbolPoint),
      withLatestFrom(this.symbolPointsFacade.allSymbolPoints$),
      filter(([action, allSymbolPoints]) => {
        return !allSymbolPoints.some((symbolPoint) => symbolPoint.name === action.symbolPointUpdateRequest.name);
      }),
      switchMap(([action]) => {
        return this.symbolPointsService.updateSymbolPoint(action.symbolPointUpdateRequest).pipe(
          map(() => {
            this.toastService.success(this.translocoService.translate('symbolPoints.customSymbolPointUpdated'));
            return SymbolPointsActions.updateCustomCompanySymbolPointSuccess({
              symbolPointUpdateRequest: action.symbolPointUpdateRequest,
            });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('symbolPoints.customSymbolPointUpdateFailed'));
            return of(SymbolPointsActions.updateCustomCompanySymbolPointFailure());
          })
        );
      })
    )
  );

  constructor(
    private actions$: Actions,
    private licenseApi: LicenseApi,
    private store: Store<SymbolPointsState>,
    private symbolPointsFacade: SymbolPointsFacade,
    private symbolPointsService: SymbolPointsService,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) {
    this.licenseApi.licenseAccountId$.pipe(takeUntilDestroyed()).subscribe((accountId) => {
      if (accountId) {
        this.store.dispatch(SymbolPointsActions.loadSymbolPoints());
        this.store.dispatch(SymbolPointsActions.loadCompanySettings());
      }
    });
  }
}
