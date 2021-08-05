import { Injectable } from '@angular/core';
import { catchError } from 'node_modules/rxjs/operators';
import { ToastService } from '@hcworkspace/utils-common';
import { of } from 'rxjs/internal/observable/of';
import { map, switchMap } from 'rxjs/operators';
import { UserSettingsService } from '@hcworkspace/application-settings';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { TranslocoService } from '@ngneat/transloco';
import * as SharedSettingsDataAccessActions from './shared-settings.actions';
import { SymbolPointIds } from '@hcworkspace/data-models/estimate-models';
@Injectable()
export class SharedSettingsEffects {
  loadUserAppSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedSettingsDataAccessActions.LoadUserAppSettings),
      switchMap(() => {
        return this.userSettingsService.getUserAppData().pipe(
          map((data: any) => {
            return SharedSettingsDataAccessActions.UserAppSettingsLoaded({ payload: data.value })
          }),
          catchError((error) => {
            return of(SharedSettingsDataAccessActions.UserAppSettingsLoadError(error));
          })
        );
      })
    )
  );
  saveUserSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedSettingsDataAccessActions.SaveUserAppSettings),
      switchMap((action) => {
        return this.userSettingsService.saveUserAppData(action.payload).pipe(
          map((data: any) => {
            this.toastService.success(this.translocoService.translate('settings.canvasSettings.saveUserAppSettingsSuccess'));
            return SharedSettingsDataAccessActions.UserAppSettingsSaved({ payload: data.value })
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('settings.canvasSettings.saveUserAppSettingsError'));
            return of(SharedSettingsDataAccessActions.UserAppSettingsSaveError(error));
          })
        );
      })
    )
  );

  loadSelectedSymbolPoints$ = createEffect(() => this.actions$.pipe(
    ofType(SharedSettingsDataAccessActions.UserSettingsActionTypes.LoadSelectedSymbolPointIds),
    switchMap(() => {
      return this.userSettingsService.getSelectedSymbolPoints().pipe(
        map((response: SymbolPointIds) => SharedSettingsDataAccessActions.LoadSelectedSymbolPointIdsSuccess({ payload: response.data.chosenSymbolPointIds })),
        catchError(() => {
          return of(SharedSettingsDataAccessActions.LoadSelectedSymbolPointIdsFailure())
        })
      )
    })
  ));
  
  // update symbol points
  saveSymbolPoints$ = createEffect(() => this.actions$.pipe(
    ofType(SharedSettingsDataAccessActions.LoadUpdatedSymbolPointIds),
    switchMap((action) => {
      return this.userSettingsService.saveSelectedSymbolPoints(action.payload).pipe(
        map((updatedSymbolPoints: SymbolPointIds) => {
          this.toastService.success(this.translocoService.translate('settings.symbolPoints.symbolPointsUpdated'));
          return SharedSettingsDataAccessActions.LoadUpdatedSymbolPointIdsSuccess({ payload: updatedSymbolPoints.data.chosenSymbolPointIds })
        }),
        catchError(() => {            
          this.toastService.error(this.translocoService.translate('settings.symbolPoints.symbolPointsCouldNotBeUpdated'));
          return of(SharedSettingsDataAccessActions.LoadUpdatedSymbolPointIdsFailure());
        })
      );
    })
  ));
  constructor(private actions$: Actions,
    private userSettingsService: UserSettingsService, private toastService: ToastService,
    private translocoService: TranslocoService) { }
}