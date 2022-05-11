import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Observable, throwError } from 'rxjs';
import { ApplicationSettingsState } from './application-settings.reducer';
import { switchMap, map, catchError, mergeMap, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import {
  AppSettingsActionTypes,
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
  loadUserAppSettings$ = createEffect(() => this.dataPersistence.fetch(AppSettingsActionTypes.LoadUserAppSettings, {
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
  }));

  saveUserAppSettings$ = createEffect(() => this.dataPersistence.fetch(AppSettingsActionTypes.SaveUserAppSettings, {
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
  }));

  private handleError(operation, error): Observable<any> {
   // this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<ApplicationSettingsState>,
    private userSettingsService: UserSettingsService,
    private regionalSettingsService: RegionalSettingsService,
    private router: Router
  ) {}
}
