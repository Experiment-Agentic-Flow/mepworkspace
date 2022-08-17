import { Injectable, OnDestroy } from '@angular/core';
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
import { AppSettingsStateService } from '../application-services/state.service';

@Injectable()
export class ApplicationSettingsEffects{
 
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

  saveCompanySettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AppSettingsActionTypes.SaveCompanySettings),
      withLatestFrom(this.appSettingsStateService.improveIndustrySelectionEnabled$),
      switchMap(([action, improveIndustrySelectionEnabled]) => {
        const a: SaveCompanySettings = <SaveCompanySettings>action;
        return this.companySettingsService.saveCompanySettings(a.payload).pipe(
          map((companySettings) => {
            if (a.payload.isEditMode) {
              if (improveIndustrySelectionEnabled) {
                this.toastService.success(this.translocoService.translate('region.industriesResetSuccessfully'));
              } else {
                this.toastService.success(this.translocoService.translate('region.industryResetSuccessfully'));
              }
            }
            return new CompanySettingsSaved(companySettings);
          }),
          catchError((error) => {
            if (a.payload.isEditMode) {
              this.toastService.error(this.translocoService.translate('region.industryResetError'));
            }
            return of(new ApplicationSettingsError(error));
          })
        );
      })
    )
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
    private companySettingsService: CompanySettingsService,
    private regionalSettingsService: RegionalSettingsService,
    private logsFacade: LogsFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private appSettingsStateService: AppSettingsStateService
  ) {}
}
