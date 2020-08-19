import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from './application-settings.facade';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, Effect, ofType } from '@ngrx/effects';
import { Observable, throwError } from 'rxjs';
import { ApplicationSettingsState } from './application-settings.reducer';
import { Region, CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { switchMap, map, catchError, mergeMap, tap, withLatestFrom } from 'rxjs/operators';
import { CompanySettingsService } from '../services/company-settings.service';
import { LogsFacade } from '@hcworkspace/logger';
import { Router } from '@angular/router';
import {
  AppSettingsActionTypes,
  LoadCompanySettings,
  CompanySettingsLoaded,
  AddCompanySettings,
  CompanySettingsLoadedSuccess,
  BuildCompanySettings,
  ApplicationSettingsError,
  LoadUserAppSettings,
  UserAppSettingsLoaded,
  UserAppSettingsLoadError,
  SaveUserAppSettings,
  UserAppSettingsSaved,
  UserAppSettingsSaveError,
  ReadyForGainsightCall
} from './application-settings.actions';
import { RegionalSettingsService } from '../services/regional-settings.service';
import { DataPersistence } from '@nrwl/angular';
import { UserSettingsService } from '../services/user-settings.service';

@Injectable()
export class ApplicationSettingsEffects {
  @Effect()
  loadCompanySettings$ = this.dataPersistence.fetch(AppSettingsActionTypes.LoadCompanySettings, {
    run: (action: LoadCompanySettings, state: ApplicationSettingsState) => {
      return this.companySettingsService.getCompanySettings(action.payload).pipe(
        mergeMap((settings: CompanySettings) => {
          if (!settings.region) {
            settings.region = '' as Region;
            return [new CompanySettingsLoaded(settings)];
          }
          return [new CompanySettingsLoaded(settings), new ReadyForGainsightCall()];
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
    run: (action: AddCompanySettings, state: ApplicationSettingsState) => {
      return this.companySettingsService
        .addCompanySettings(action.payload)
        .pipe(
          tap(_ => {
            if(action.payload.isEditMode) {
              this.toastService.success(this.translocoService.translate('region.industryResetSuccessfully'))
            }
          }),
          mergeMap((companySettings: CompanySettings) => [
            new CompanySettingsLoaded(companySettings),
            new CompanySettingsLoadedSuccess(companySettings),
            new ReadyForGainsightCall()
          ])
        );
    },
    onError: (action: AddCompanySettings, error) => {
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
      const a: BuildCompanySettings = <BuildCompanySettings> action;
      return this.regionalSettingsService.buildSettings(a.payload.region, regionSettings).pipe(
        map(settings => {
          a.payload.regionSettings = settings;
          return new AddCompanySettings(a.payload);
        }),
        catchError(error => this.handleError('Building the Company settings', error))
      )
      }
    )
  );

  @Effect({ dispatch: false })
  navigateToEstimates$ = this.actions$.pipe(
    ofType(AppSettingsActionTypes.CompanySettingsLoadedSuccess),
    tap((action: CompanySettingsLoadedSuccess) => {
      if (action.payload.region && action.payload.region.length > 0) {
        this.logsFacade.saveLog(
          'Region ' + action.payload.region + '  was added for the current customer ' + action.payload.tenant
        );
        this.router.navigate(['estimates']);
      }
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
    private logsFacade: LogsFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private router: Router,
    private toastService: ToastService,
    private translocoService: TranslocoService,
  ) {}
}
