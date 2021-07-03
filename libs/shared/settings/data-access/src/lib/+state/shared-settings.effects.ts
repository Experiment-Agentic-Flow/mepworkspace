import { Injectable } from '@angular/core';
import { catchError } from 'node_modules/rxjs/operators';
import { ToastService } from '@hcworkspace/utils-common';
import { of } from 'rxjs/internal/observable/of';
import { map, switchMap } from 'rxjs/operators';
import { UserSettingsService } from '@hcworkspace/application-settings';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { TranslocoService } from '@ngneat/transloco';
import * as SharedSettingsDataAccessActions from './shared-settings.actions';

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
            this.toastService.success(this.translocoService.translate('canvasSettings.saveUserAppSettingsSuccess'));
            return SharedSettingsDataAccessActions.UserAppSettingsSaved({ payload: data.value })
          }),
          catchError((error) => {
            this.toastService.success(this.translocoService.translate('canvasSettings.saveUserAppSettingsError'));
            return of(SharedSettingsDataAccessActions.UserAppSettingsSaveError(error));
          })
        );
      })
    )
  );
  constructor(private actions$: Actions,
    private userSettingsService: UserSettingsService, private toastService: ToastService,
    private translocoService: TranslocoService) { }
}