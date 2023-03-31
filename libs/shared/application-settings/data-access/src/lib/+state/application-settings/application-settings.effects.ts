import { Injectable } from '@angular/core';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';

import { ApplicationSettings, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';

import { ApplicationSettingsService } from '../../services/application-settings.service';
import { RegionalSettingsService } from '../../services/regional-settings.service';
import * as ApplicationActions from './application-settings.actions';
import * as ApplicationSettingsActions from './application-settings.actions';
import { ApplicationSettingsFacade } from './application-settings.facade';

//use this setting update fix temporary till refactoring on effects for loadApplicationSettings and saveApplicationSettings is done.
function setSelectedIndustriesIfNeeded(applicationSettings) {
  // Set selectedIndustries to the current industry if not already set
  if (!applicationSettings.selectedIndustries || applicationSettings.selectedIndustries.length < 1) {
    applicationSettings.selectedIndustries = [applicationSettings.industry];
  }
}

@Injectable()
export class ApplicationSettingsEffects {
  loadApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActions.loadApplicationSettings),
      switchMap(() =>
        this.applicationSettingsService.getApplicationSettings().pipe(
          map((settings) => {
            if (!settings.region || settings.selectedIndustries?.length === 0) {
              return ApplicationActions.selectRegionForApplicationSettings();
            } else {
              return ApplicationActions.loadApplicationSettingsSuccess({ applicationSettings: settings });
            }
            // } else if (settings.region && !settings.industry) {
            //   settings.industry = DiscriminatorIndustry.Mechanical;
            //   return ApplicationActions.setDefaultIndustrySettings({ applicationSettings: settings });
            // }
            // setSelectedIndustriesIfNeeded(settings);            
          }),
          catchError((error) => {
            return of(ApplicationActions.loadApplicationSettingsFailure({ error }));
          })
        )
      )
    )
  );

  saveApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActions.saveApplicationSettings),
      switchMap((action) => {
        // const appSettings = { ...action.applicationSettings };
        // setSelectedIndustriesIfNeeded(appSettings);

        return this.applicationSettingsService.saveApplicationSettings(action.applicationSettings).pipe(
          map((applicationSettings: ApplicationSettings) => {
            if (action.applicationSettings.isEditMode) {
              this.toastService.success(this.translocoService.translate('region.industriesResetSuccessfully'));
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

  buildApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActions.buildApplicationSettings),
      withLatestFrom(this.applicationSettingsFacade.regionSettings$),
      switchMap(([action, regionSettings]) => {
        return this.regionalSettingsService.buildSettings(action.applicationSettings.region, regionSettings).pipe(
          map((settings) => {
            const applicationSettings = { ...action.applicationSettings };
            applicationSettings.regionSettings = settings;
            return ApplicationActions.saveApplicationSettings({ applicationSettings: applicationSettings });
          }),
          catchError((error) => {
            this.handleError('Building the Application settings', error);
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
        return ApplicationActions.saveApplicationSettings({ applicationSettings: action.applicationSettings });
      })
    )
  );

  protected handleError(operation, error) {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
  }

  constructor(
    protected actions$: Actions,
    protected applicationSettingsService: ApplicationSettingsService,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected applicationSettingsFacade: ApplicationSettingsFacade,
    protected regionalSettingsService: RegionalSettingsService,
    protected logsFacade: LogsFacade
  ) {}
}
