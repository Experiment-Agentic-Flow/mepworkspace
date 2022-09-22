import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { catchError, map, exhaustMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import * as HcuiApplicationSettingsActions from './application-settings.actions';
import { ApplicationSettingsEffects, ApplicationSettingsService, RegionalSettingsService, ApplicationSettingsFacade, StateService } from '@hcworkspace/shared/application-settings/data-access';

@Injectable()
export class HcuiApplicationSettingsEffects extends ApplicationSettingsEffects {
  updateWbsForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiApplicationSettingsActions.saveApplicationWbsForest),
      exhaustMap((action) => {
        console.log("updateWbsForest");
        return this.applicationSettingsService.saveApplicationSettings(action.applicationSettings).pipe(
          map((applicationSettings) => {
            return HcuiApplicationSettingsActions.saveApplicationWbsForestSuccess({ applicationSettings: applicationSettings });
          }),
          catchError((error) => {
            this.handleError('Set Wbs Forest Success', error);
            return of(HcuiApplicationSettingsActions.saveApplicationWbsForestFailure({ error }));
          })
        );
      })
    )
  );
  
  constructor(
    protected actions$: Actions,
    protected applicationSettingsService: ApplicationSettingsService,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected applicationSettingsFacade: ApplicationSettingsFacade,
    protected regionalSettingsService: RegionalSettingsService,
    protected logsFacade: LogsFacade,
    protected appSettingsStateService: StateService
  ) {
    super(actions$, applicationSettingsService, toastService, translocoService, applicationSettingsFacade, regionalSettingsService, logsFacade, appSettingsStateService)
  }
}
