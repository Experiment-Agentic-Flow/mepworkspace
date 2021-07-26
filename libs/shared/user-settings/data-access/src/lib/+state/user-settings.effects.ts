import { Injectable } from '@angular/core';
import { catchError } from 'node_modules/rxjs/operators';
import { ToastService } from '@hcworkspace/utils-common';
import { of } from 'rxjs/internal/observable/of';
import { map, switchMap } from 'rxjs/operators';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { TranslocoService } from '@ngneat/transloco';
import * as SharedSettingsDataAccessActions from './user-settings.actions';
import { UserSettingsService } from '../services/user-settings.service';

@Injectable()
export class SharedSettingsEffects {
  loadUserSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedSettingsDataAccessActions.LoadUserSettings),
      switchMap(() => {
        return this.userSettingsService.getUserAppAndCustomerData().pipe(
          map((data: any) => {
            return SharedSettingsDataAccessActions.LoadUserSettingsSuccess({ payload: data.value })
          }),
          catchError((error) => {
            return of(SharedSettingsDataAccessActions.LoadUserSettingsFailure(error));
          })
        );
      })
    )
  );
  saveUserSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedSettingsDataAccessActions.SaveUserSettings),
      switchMap((action) => {
        return this.userSettingsService.saveUserAppAndCustomerData(action.payload).pipe(
          map((data: any) => {
            this.toastService.success(this.translocoService.translate('canvasSettings.saveUserAppSettingsSuccess'));
            return SharedSettingsDataAccessActions.SaveUserSettingsSuccess({ payload: data.value })
          }),
          catchError((error) => {
            this.toastService.success(this.translocoService.translate('canvasSettings.saveUserAppSettingsError'));
            return of(SharedSettingsDataAccessActions.SaveUserSettingsFailure(error));
          })
        );
      })
    )
  );

  constructor(
    private actions$: Actions,
    private userSettingsService: UserSettingsService, 
    private toastService: ToastService,
    private translocoService: TranslocoService) { }
}