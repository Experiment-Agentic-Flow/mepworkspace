import { Injectable } from '@angular/core';
import { Actions, Effect, ofType } from '@ngrx/effects';
import { Observable, throwError } from 'rxjs';
import { ApplicationSettingsState } from './application-settings.reducer';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { switchMap, map, catchError } from 'rxjs/operators';
import { CompanySettingsService } from '../services/company-settings.service';
import { LogsFacade } from '@hcworkspace/logger';
import { Router } from '@angular/router';
import {
  AppSettingsActionTypes,
  LoadCompanySettings,
  CompanySettingsLoaded,
  AddCompanySettings,
  BuildCompanySettings,
  ApplicationSettingsError,
  LoadUserAppSettings,
  UserAppSettingsLoaded,
  UserAppSettingsLoadError,
  SaveUserAppSettings,
  UserAppSettingsSaved,
  UserAppSettingsSaveError,
  SelectRegionForAppSetting
} from './application-settings.actions';
import { RegionalSettingsService } from '../services/regional-settings.service';
import { DataPersistence } from '@nrwl/nx';
import { UserSettingsService } from '../services/user-settings.service';

@Injectable()
export class ApplicationSettingsEffects {
  @Effect()
  loadCompanySettings$ = this.dataPersistence.fetch(AppSettingsActionTypes.LoadCompanySettings, {
    run: (action: LoadCompanySettings, state: any) => {
      const customerId = state.customer.customer.accountId; //REMOVE: use claim in service
      return this.companySettingsService.getCompanySettings(customerId).pipe(
        map((settings: CompanySettings) => {
          if (settings.region == null) {
            return new SelectRegionForAppSetting();
          } else {
            return new CompanySettingsLoaded(settings);
          }
        })
      );
    },
    onError: (action: LoadCompanySettings, error) => {
      console.error('Error', error);
      return new ApplicationSettingsError(error);
    }
  });

  @Effect()
  saveCompanySettings$ = this.dataPersistence.fetch(AppSettingsActionTypes.AddCompanySettings, {
    run: (action: AddCompanySettings) => {
      return this.companySettingsService
        .addCompanySettings(action.payload)
        .pipe(map((companySettings: CompanySettings) => new CompanySettingsLoaded(companySettings)));
    },
    onError: (action: AddCompanySettings, error) => {
      console.error('Error', error);
      return new ApplicationSettingsError(error);
    }
  });

  @Effect()
  buildCompanySettings$ = this.actions$.pipe(
    ofType(AppSettingsActionTypes.BuildCompanySettings),
    switchMap((action: BuildCompanySettings) =>
      this.regionalSettingsService.buildSettings(action.payload.region).pipe(
        map(settings => {
          action.payload.regionSettings = settings;
          return new AddCompanySettings(action.payload);
        }),
        catchError(error => this.handleError('Building the Company settings', error))
      )
    )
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
          return new UserAppSettingsSaved(data);
        })
      );
    },

    onError: (action: SaveUserAppSettings, error) => {
      console.error('Error', error);
      return new UserAppSettingsSaveError(error);
    }
  });

  private handleError(operation, error): Observable<any> {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<ApplicationSettingsState>,
    private companySettingsService: CompanySettingsService,
    private userSettingsService: UserSettingsService,
    private regionalSettingsService: RegionalSettingsService,
    private logsFacade: LogsFacade
  ) {}
}
