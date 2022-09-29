import { Injectable } from '@angular/core';
import { catchError, withLatestFrom } from 'node_modules/rxjs/operators';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { TranslocoService } from '@ngneat/transloco';
import * as UserSettingsActions from './user-settings.actions';
import { UserSettingsService } from '../services/user-settings.service';
import { StateService } from '../application-services/state.service';

@Injectable()
export class SharedSettingsEffects {
  loadUserSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserSettingsActions.LoadUserSettings),
      withLatestFrom(this.stateService.defaultKeyboardShortcuts$),
      switchMap(([_action, defaultKeyboardShortcuts]) => {
        return this.userSettingsService.getUserAppAndCustomerData().pipe(
          map((data) => {
            //Note: the reducer will initialize default values when we get null response
            return UserSettingsActions.LoadUserSettingsSuccess({ payload: data?.value, defaultKeyboardShortcuts });
          }),
          catchError((error) => {
            return of(UserSettingsActions.LoadUserSettingsFailure({ error, defaultKeyboardShortcuts }));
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
            this.toastService.success(
              this.translocoService.translate('settings.canvasSettings.saveUserAppSettingsSuccess')
            );
            return UserSettingsActions.SaveUserSettingsSuccess({ payload: data.value });
          }),
          catchError((error) => {
            this.toastService.error(
              this.translocoService.translate('settings.canvasSettings.saveUserAppSettingsError')
            );
            return of(UserSettingsActions.SaveUserSettingsFailure(error));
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
    private stateService: StateService
  ) {}
}
