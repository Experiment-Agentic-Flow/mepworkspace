import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from './application-settings.facade';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, Effect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { ApplicationSettingsState } from './application-settings.reducer';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { switchMap, map, catchError, withLatestFrom, exhaustMap, tap } from 'rxjs/operators';
import { CompanySettingsService } from '../services/company-settings.service';
import { LogsFacade } from '@hcworkspace/logger';
import {
  AppSettingsActionTypes,
  CompanySettingsLoaded,
  SaveCompanySettings,
  BuildCompanySettings,
  ApplicationSettingsError,
  LoadUserAppSettings,
  UserAppSettingsLoaded,
  UserAppSettingsLoadError,
  SaveUserAppSettings,
  UserAppSettingsSaved,
  UserAppSettingsSaveError,
  SelectRegionForCompanySettings,
  SetDefaultIndustrySetting,
  CompanySettingsSaved,
  SaveCompanyWbsForestSuccess,
  SaveCompanyWbsForest
} from './application-settings.actions';
import { RegionalSettingsService } from '../services/regional-settings.service';
import { DataPersistence } from '@nrwl/angular';
import { UserSettingsService } from '../services/user-settings.service';
import { AppSettingsStateService } from '../application-services/state.service';

@Injectable()
export class ApplicationSettingsEffects {

  @Effect()
  loadCompanySettings$ = this.actions$.pipe(
    ofType(AppSettingsActionTypes.LoadCompanySettings),
    withLatestFrom(this.stateService.selectedCustomer$),
    switchMap(([action, selectedCustomer]) => {
      return this.companySettingsService.getCompanySettings(selectedCustomer.accountId).pipe(
        map(settings => {
          if (!settings.region) {
            return new SelectRegionForCompanySettings();
          } else if (settings.region && !settings.industry) {
            return new SetDefaultIndustrySetting(settings);
          }
          return new CompanySettingsLoaded(settings);
        })
      );
    }),
    catchError(error => {
      this.handleError('Error loading company settings', error);
      return of(new ApplicationSettingsError(error));
    })
  );

  @Effect()
  saveCompanySettings$ = this.dataPersistence.fetch(AppSettingsActionTypes.SaveCompanySettings, {
    run: (action: SaveCompanySettings) => {
      return this.companySettingsService.saveCompanySettings(action.payload).pipe(
        map((companySettings: CompanySettings) => {
          if (action.payload.isEditMode) {
            this.toastService.success(this.translocoService.translate('region.industryResetSuccessfully'));
          }
          return new CompanySettingsSaved(companySettings);
        })
      );
    },
    onError: (action: SaveCompanySettings, error) => {
      console.error('Error', error);
      if (action.payload.isEditMode) {
        this.toastService.error(this.translocoService.translate('region.industryResetError'));
      }
      return new ApplicationSettingsError(error);
    }
  });

  @Effect()
  buildCompanySettings$ = this.actions$.pipe(
    ofType(AppSettingsActionTypes.BuildCompanySettings),
    withLatestFrom(this.applicationSettingsFacade.regionSettings$),
    switchMap(([action, regionSettings]) => {
      const a: BuildCompanySettings = <BuildCompanySettings>action;
      return this.regionalSettingsService.buildSettings(a.payload.region, regionSettings).pipe(
        map(settings => {
          a.payload.regionSettings = settings;
          return new SaveCompanySettings(a.payload);
        }),
        catchError(error => {
          this.handleError('Building the Company settings', error);
          return of(new ApplicationSettingsError(error));
        })
      );
    })
  );

  @Effect()
  updateIndustrySettings$ = this.actions$.pipe(
    ofType(AppSettingsActionTypes.SetDefaultIndustrySetting),
    map((action: SetDefaultIndustrySetting) => {
      action.payload.industry = 'Mechanical';
      return new SaveCompanySettings(action.payload);
    })
  );

  @Effect()
  updateWbsForest$ = this.actions$.pipe(
    ofType<SaveCompanyWbsForest>(AppSettingsActionTypes.SaveCompanyWbsForest),
    exhaustMap(action => {
      return this.companySettingsService.saveCompanySettings(action.payload).pipe(
        map(settings => {
          return new SaveCompanyWbsForestSuccess(settings);
        }),
        catchError(error => {
          this.handleError('Set Wbs Forest Success', error);
          return of(new ApplicationSettingsError(error));
        })
      );
    })
  );

  @Effect() loadUserAppSettings$ = this.dataPersistence.fetch(AppSettingsActionTypes.LoadUserAppSettings, {
    run: (action: LoadUserAppSettings, state: ApplicationSettingsState) => {
      return this.userSettingsService.getUserAppData().pipe(
        map(data => {
          return new UserAppSettingsLoaded(data);
        })
      );
    },

    onError: (action: LoadUserAppSettings, error) => {
      console.error('Error', error);
      return new UserAppSettingsLoadError(error);
    }
  });

  @Effect() saveUserAppSettings$ = this.dataPersistence.fetch(AppSettingsActionTypes.SaveUserAppSettings, {
    run: (action: SaveUserAppSettings, state: ApplicationSettingsState) => {
      return this.userSettingsService.saveUserAppData(action.payload).pipe(
        map(data => {
          this.toastService.success(this.translocoService.translate('userSettings.userSettingssavedSuccess'));
          return new UserAppSettingsSaved(data);
        })
      );
    },

    onError: (action: SaveUserAppSettings, error) => {
      console.error('Error', error);
      return new UserAppSettingsSaveError(error);
    }
  });

  private handleError(operation, error) {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
  }

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<ApplicationSettingsState>,
    private companySettingsService: CompanySettingsService,
    private userSettingsService: UserSettingsService,
    private regionalSettingsService: RegionalSettingsService,
    private logsFacade: LogsFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private stateService: AppSettingsStateService
  ) {}
}
