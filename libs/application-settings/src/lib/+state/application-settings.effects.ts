import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from './application-settings.facade';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of, Subject } from 'rxjs';
import { ApplicationSettingsState } from './application-settings.reducer';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { switchMap, map, catchError, withLatestFrom, exhaustMap, takeUntil } from 'rxjs/operators';
import { CompanySettingsService } from '../services/company-settings.service';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import {
  AppSettingsActionTypes,
  CompanySettingsLoaded,
  SaveCompanySettings,
  BuildCompanySettings,
  ApplicationSettingsError,
  SelectRegionForCompanySettings,
  SetDefaultIndustrySetting,
  CompanySettingsSaved,
  SaveCompanyWbsForestSuccess,
  SaveCompanyWbsForest,
  SaveDefaultMeasurementUnitsSuccess,
  SetDefaultMeasurementUnits,
} from './application-settings.actions';
import { RegionalSettingsService } from '../services/regional-settings.service';
import { DataPersistence } from '@nrwl/angular';
import { UserSettingsService } from '../services/user-settings.service';
import { AppSettingsStateService } from '../application-services/state.service';

@Injectable()
export class ApplicationSettingsEffects {
  unsubscribe = new Subject();
  improveIndustrySelectionEnabled: boolean;

  loadCompanySettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AppSettingsActionTypes.LoadCompanySettings),
      switchMap(() => {
        return this.companySettingsService.getCompanySettings().pipe(
          map((settings) => {
            if (!settings.region) {
              return new SelectRegionForCompanySettings();
            } else if (settings.region && !settings.industry) {
              return new SetDefaultIndustrySetting(settings);
            }
            return new CompanySettingsLoaded(settings);
          })
        );
      }),
      catchError((error) => {
        this.handleError('Error loading company settings', error);
        return of(new ApplicationSettingsError(error));
      })
    )
  );

  improveIndustrySelection$ = this.appSettingsStateService.improveIndustrySelectionEnabled$.pipe(takeUntil(this.unsubscribe))
  .subscribe(isEnabled => {
    this.improveIndustrySelectionEnabled = isEnabled;
  });

  saveCompanySettings$ = createEffect(() =>
    this.dataPersistence.fetch(AppSettingsActionTypes.SaveCompanySettings, {
      run: (action: SaveCompanySettings) => {
        return this.companySettingsService.saveCompanySettings(action.payload).pipe(
          map((companySettings: CompanySettings) => {
            if (action.payload.isEditMode) {
              if (this.improveIndustrySelectionEnabled) {
                this.toastService.success(this.translocoService.translate('region.industriesResetSuccessfully'));
              } else {
                this.toastService.success(this.translocoService.translate('region.industryResetSuccessfully'));
              }
            }
            return new CompanySettingsSaved(companySettings);
          })
        );
      },
      onError: (action: SaveCompanySettings, error) => {
        if (action.payload.isEditMode) {
          this.toastService.error(this.translocoService.translate('region.industryResetError'));
        }
        return new ApplicationSettingsError(error);
      },
    })
  );

  buildCompanySettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AppSettingsActionTypes.BuildCompanySettings),
      withLatestFrom(this.applicationSettingsFacade.regionSettings$),
      switchMap(([action, regionSettings]) => {
        const a: BuildCompanySettings = <BuildCompanySettings>action;
        return this.regionalSettingsService.buildSettings(a.payload.region, regionSettings).pipe(
          map((settings) => {
            a.payload.regionSettings = settings;
            return new SaveCompanySettings(a.payload);
          }),
          catchError((error) => {
            this.handleError('Building the Company settings', error);
            return of(new ApplicationSettingsError(error));
          })
        );
      })
    )
  );

  updateIndustrySettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AppSettingsActionTypes.SetDefaultIndustrySetting),
      map((action: SetDefaultIndustrySetting) => {
        action.payload.industry = 'Mechanical';
        return new SaveCompanySettings(action.payload);
      })
    )
  );

  updateWbsForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType<SaveCompanyWbsForest>(AppSettingsActionTypes.SaveCompanyWbsForest),
      exhaustMap((action) => {
        return this.companySettingsService.saveCompanySettings(action.payload).pipe(
          map((settings) => {
            return new SaveCompanyWbsForestSuccess(settings);
          }),
          catchError((error) => {
            this.handleError('Set Wbs Forest Success', error);
            return of(new ApplicationSettingsError(error));
          })
        );
      })
    )
  );

  updateDefaultMeasurementUnits$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AppSettingsActionTypes.SetDefaultMeasurementUnits),
      withLatestFrom(this.applicationSettingsFacade.companySettings$),
      switchMap(([action, companySettings]) => {
        const a: SetDefaultMeasurementUnits = <SetDefaultMeasurementUnits>action;
        companySettings.estimationSettings.defaultMeasurementUnits = a.payload;
        return this.companySettingsService.saveCompanySettings(companySettings).pipe(
          map((settings) => {
            return new SaveDefaultMeasurementUnitsSuccess(settings);
          }),
          catchError((error) => {
            this.handleError('Set Default Measurement Units', error);
            return of(new ApplicationSettingsError(error));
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
    private dataPersistence: DataPersistence<ApplicationSettingsState>,
    private companySettingsService: CompanySettingsService,
    private regionalSettingsService: RegionalSettingsService,
    private logsFacade: LogsFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private appSettingsStateService: AppSettingsStateService
  ) {}
}
