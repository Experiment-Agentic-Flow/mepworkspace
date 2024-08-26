import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { catchError, map, exhaustMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import * as HcuiApplicationSettingsActions from './application-settings.actions';
import { ApplicationSettingsService} from '@hcworkspace/shared/application-settings/data-access';

@Injectable()
//do not extend with ApplicationSettingsEffects from shared because this will end up in multiple calls to the server because
//we have both SharedApplicationSettingsDataAccessModule and HcuiApplicationSettingsDataAccessModule imported in app.module
//and SharedApplicationSettingsDataAccessModule imports EffectsModule.forFeature([ApplicationSettingsEffects])

export class HcuiApplicationSettingsEffects {
  updateApplicationForWbs$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiApplicationSettingsActions.updateApplicationForWbs),
      exhaustMap((action) => {
        return this.applicationSettingsService.saveApplicationSettings(action.applicationSettings).pipe(
          map((applicationSettings) => {
            return HcuiApplicationSettingsActions.updateApplicationForWbsSuccess({ applicationSettings });
          }),
          catchError((error) => {
            this.handleError('Set Wbs Forest Success', error);
            return of(HcuiApplicationSettingsActions.updateApplicationForWbsFailure({ error }));
          })
        );
      })
    )
  );

  private handleError(operation, error) {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
  }

  constructor(
    protected actions$: Actions,
    protected applicationSettingsService: ApplicationSettingsService,
    protected logsFacade: LogsFacade
  ) {}
}
