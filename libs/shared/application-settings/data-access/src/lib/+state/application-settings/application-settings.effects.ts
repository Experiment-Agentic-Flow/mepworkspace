import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { catchError, map, switchMap, withLatestFrom, exhaustMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';

import { ApplicationSettings, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';

import * as ApplicationSettingsActions from './application-settings.actions';
import { ApplicationSettingsService } from '../../services/application-settings.service';
import * as ApplicationActions from './application-settings.actions';
import { ApplicationSettingsFacade } from './application-settings.facade';
import { RegionalSettingsService } from '../../services/regional-settings.service';
import { StateService } from '../../application-services/state.service';

@Injectable()
export class ApplicationSettingsEffects {
  loadApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActions.loadApplicationSettings),
      switchMap(() =>
        this.applicationSettingsService.getApplicationSettings().pipe(
          map((settings) => {
            if (!settings.region) {
              return ApplicationActions.selectRegionForApplicationSettings();
            } else if (settings.region && !settings.industry) {
              return ApplicationActions.setDefaultIndustrySettings({ applicationSettings: settings });
            }
            return ApplicationActions.loadApplicationSettingsSuccess({ applicationSettings: settings });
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
      withLatestFrom(this.appSettingsStateService.improveIndustrySelectionEnabled$),
      switchMap(([action,improveIndustrySelectionEnabled]) => {
        return this.applicationSettingsService.saveApplicationSettings(action.applicationSettings).pipe(
          map((applicationSettings: ApplicationSettings) => {
            if (action.applicationSettings.isEditMode) {
              if (improveIndustrySelectionEnabled) {
                this.toastService.success(this.translocoService.translate('region.industriesResetSuccessfully'));
              } else {
                this.toastService.success(this.translocoService.translate('region.industryResetSuccessfully'));
              }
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
        action.applicationSettings.industry = DiscriminatorIndustry.Mechanical;
        return ApplicationActions.saveApplicationSettings({ applicationSettings: action.applicationSettings });
      })
    )
  );

  updateWbsForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationActions.saveApplicationWbsForest),
      exhaustMap((action) => {
        return this.applicationSettingsService.saveApplicationSettings(action.applicationSettings).pipe(
          map((applicationSettings) => {
            return ApplicationActions.saveApplicationWbsForestSuccess({ applicationSettings: applicationSettings });
          }),
          catchError((error) => {
            this.handleError('Set Wbs Forest Success', error);
            return of(ApplicationActions.applicationSettingsFailure({ error }));
          })
        );
      })
    )
  );

  setDefaultMeasurementUnits$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationActions.setDefaultMeasurementUnits),
      withLatestFrom(this.applicationSettingsFacade.applicationSettings$),
      switchMap(([action, applicationSettings]) => {
        applicationSettings.estimationSettings.defaultMeasurementUnits = action.measurementUnits;
        return this.applicationSettingsService.saveApplicationSettings(applicationSettings).pipe(
          map((applicationSettings) => {
            return ApplicationActions.saveDefaultMeasurementUnitsSuccess({ applicationSettings: applicationSettings });
          }),
          catchError((error) => {
            this.handleError('Set Default Measurement Units', error);
            return of(ApplicationActions.applicationSettingsFailure({ error }));
          })
        );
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
    private logsFacade: LogsFacade,
    private appSettingsStateService: StateService
  ) {}
}
