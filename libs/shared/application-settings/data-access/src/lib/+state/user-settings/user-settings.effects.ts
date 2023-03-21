import { Injectable } from '@angular/core';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';

import { UserData } from '@hcworkspace/data-models/estimate-models';

import { UserSettingsService } from '../../services/user-settings.service';
import { RegionalSettingsService } from '../../services/regional-settings.service';
import * as UserSettingsActions from './user-settings.actions';
import { UserSettingsFacade } from './user-settings.facade';

@Injectable()
export class UserSettingsEffects {
  loadUserSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserSettingsActions.loadUserSettings),
      switchMap(() =>
        this.userSettingsService.getUserData().pipe(
          map((settings) => {
            return UserSettingsActions.loadUserSettingsSuccess({ userSettings: settings });
          }),
          catchError((error) => {
            return of(UserSettingsActions.loadUserSettingsFailure({ error }));
          })
        )
      )
    )
  );

  saveUserSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserSettingsActions.saveUserSettings),
      switchMap((action) => {
        return this.userSettingsService.saveUserData(action.userSettings).pipe(
          map((userSettings: UserData) => {
            return UserSettingsActions.saveUserSettingsSuccess({ userSettings: userSettings });
          }),
          catchError((error) => {
            return of(UserSettingsActions.userSettingsFailure({ error }));
          })
        );
      })
    )
  );

  protected handleError(operation, error) {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
  }

  constructor(
    protected actions$: Actions,
    protected userSettingsService: UserSettingsService,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected userSettingsFacade: UserSettingsFacade,
    protected regionalSettingsService: RegionalSettingsService,
    protected logsFacade: LogsFacade
  ) {}
}
