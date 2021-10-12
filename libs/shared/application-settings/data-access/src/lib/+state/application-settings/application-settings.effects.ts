import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { catchError, concatMap, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import * as ApplicationSettingsActions from './application-settings.actions';
import { ApplicationSettingsService } from '../../services/application-settings.service';
import * as ApplicationActions from './application-settings.actions';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { ApplicationSettingsFacade } from './application-settings.facade';
import { RegionalSettingsService } from '../../services/regional-settings.service';

@Injectable()
export class ApplicationSettingsEffects {
  
  loadApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActions.loadApplicationSettings),
      concatMap((action) =>
        this.applicationSettingsService.getApplicationSettings().pipe(
          map((applicationSettings) => {
            if (!applicationSettings.region) {
              return ApplicationActions.selectRegionForApplicationSettings();
            } else if (applicationSettings.region && !applicationSettings.industry) {
              return ApplicationActions.setDefaultIndustrySettings({ applicationSettings: applicationSettings });
            }
            return ApplicationActions.loadApplicationSettingsSuccess({ applicationSettings: applicationSettings });
          }),
          catchError((error) => {
            return of(ApplicationActions.loadApplicationSettingsFailure({ error }));
          })
        )
      )
    )
  );

  saveCompanySettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActions.saveApplicationSettings),
      switchMap((action) => {
        return this.applicationSettingsService.saveApplicationSettings(action.applicationSettings).pipe(
          map((applicationSettings: ApplicationSettings) => {
            if (action.applicationSettings.isEditMode) {
              this.toastService.success(this.translocoService.translate('region.industryResetSuccessfully'));
            }
            return ApplicationActions.saveApplicationSettingsSuccess({ applicationSettings: applicationSettings });
          }),
          catchError((error) => {
            if (action.applicationSettings.isEditMode) {
              this.toastService.error(this.translocoService.translate('region.industryResetError'));
            }
            return of(ApplicationActions.applicationSettingsFailure({ error }));
          })
        );
      })
    )
  );

  buildCompanySettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActions.buildApplicationSettings),
      withLatestFrom(this.applicationSettingsFacade.regionSettings$),
      switchMap(([action, regionSettings]) => {
        return this.regionalSettingsService.buildSettings(action.applicationSettings.region, regionSettings).pipe(
          map((settings) => {
            action.applicationSettings.regionSettings = settings;
            return ApplicationActions.saveApplicationSettings({ applicationSettings: action.applicationSettings });
          }),
          catchError((error) => {
            this.handleError('Building the Company settings', error);
            return of(ApplicationActions.applicationSettingsFailure({ error }));
          })
        );
      })
    )
  );

  updateIndustrySettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationActions.setDefaultIndustrySettings),
      map((action) => {
        action.applicationSettings.industry = 'Mechanical';
        return ApplicationActions.saveApplicationSettings({ applicationSettings: action.applicationSettings });
      })
    )
  );
  private handleError(operation, error) {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
  }

  constructor(
    private actions$: Actions,
    private applicationSettingsService: ApplicationSettingsService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private regionalSettingsService: RegionalSettingsService,
    private logsFacade: LogsFacade
  ) {}
}
