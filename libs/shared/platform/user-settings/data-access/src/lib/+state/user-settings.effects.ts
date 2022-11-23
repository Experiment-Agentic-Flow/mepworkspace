import { Injectable } from '@angular/core';
import { catchError, withLatestFrom } from 'node_modules/rxjs/operators';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { TranslocoService } from '@ngneat/transloco';
import * as UserSettingsActions from './user-settings.actions';
import { UserSettingsService } from '../services/user-settings.service';
import { UserSettingsConfig } from '../config/user-settings.config';

@Injectable()
export class SharedSettingsEffects {
  loadUserSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserSettingsActions.LoadUserSettings),
      switchMap((_action) => {
        return this.userSettingsService.getUserAppAndCustomerData().pipe(
          map((data) => {
            //Note: the application should initialize default values when we get null response
            return UserSettingsActions.LoadUserSettingsSuccess({ payload: data?.value });
          }),
          catchError((error) => {
            return of(UserSettingsActions.LoadUserSettingsFailure({ error }));
          })
        );
      })
    )
  );
  saveUserSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserSettingsActions.SaveUserSettings),
      switchMap((action) => {
        return this.userSettingsService.saveUserAppAndCustomerData(action.payload).pipe(
          map((data: any) => {
            if (!this.userSettingsConfig.hideSucessToast) {
              this.toastService.success(
                this.translocoService.translate('settings.canvasSettings.saveUserAppSettingsSuccess')
              );
            }
            return UserSettingsActions.SaveUserSettingsSuccess({ payload: data.value });
          }),
          catchError((error) => {
            if (!this.userSettingsConfig.hideFailureToast) {
              this.toastService.error(
                this.translocoService.translate('settings.canvasSettings.saveUserAppSettingsError')
              );
            }
            return of(UserSettingsActions.SaveUserSettingsFailure(error));
          })
        );
      })
    )
  );

  updateUserSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserSettingsActions.UpdateUserSettings),
      switchMap((action) => {
        return this.userSettingsService.updateUserAppAndCustomerData(action.propertyPath, action.payload).pipe(
          map((data: any) => {
            if (!this.userSettingsConfig.hideSucessToast) {
              this.toastService.success(
                this.translocoService.translate('settings.canvasSettings.saveUserAppSettingsSuccess')
              );
            }
            return UserSettingsActions.UpdateUserSettingsSuccess({ payload: data.value });
          }),
          catchError((error) => {
            if (!this.userSettingsConfig.hideFailureToast) {
              this.toastService.error(
                this.translocoService.translate('settings.canvasSettings.updateUserAppSettingsError')
              );
            }
            return of(UserSettingsActions.UpdateUserSettingsFailure(error));
          })
        );
      })
    )
  );

  constructor(
    private actions$: Actions,
    private userSettingsService: UserSettingsService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private userSettingsConfig: UserSettingsConfig,
  ) { }
}
