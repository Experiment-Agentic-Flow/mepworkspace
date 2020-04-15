import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { SettingsServicePartialState } from './settings-service.reducer';
import {
  LoadSettingsService,
  SettingsServiceLoaded,
  SettingsServiceLoadError,
  SettingsServiceActionTypes,
  UserAppSettingsLoaded,
  UserAppSettingsLoadError,
  LoadUserAppSettings,
  SaveUserAppSettings,
  UserAppSettingsSaved,
  UserAppSettingsSaveError
} from './settings-service.actions';
import { SettingsService } from '@hcworkspace/settings-service';
import { map } from 'rxjs/operators';

@Injectable()
export class SettingsServiceEffects {
  @Effect() loadUserAppSettings$ = this.dataPersistence.fetch(SettingsServiceActionTypes.LoadUserAppSettings, {
    run: (action: LoadUserAppSettings, state: SettingsServicePartialState) => {
      return this.settingsService.getUserAppData().pipe(
        map(data => {
          console.log("effect userAppsettings loaded" + data);
          return new UserAppSettingsLoaded(data);
        })
      );
    },

    onError: (action: LoadUserAppSettings, error) => {
      console.error('Error', error);
      return new UserAppSettingsLoadError(error);
    }
  });

  @Effect() saveUserAppSettings$ = this.dataPersistence.fetch(SettingsServiceActionTypes.SaveUserAppSettings, {
    run: (action: SaveUserAppSettings, state: SettingsServicePartialState) => {
      return this.settingsService.saveUserAppData(action.payload.toDto()).pipe(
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

  constructor(private actions$: Actions, private dataPersistence: DataPersistence<SettingsServicePartialState>, private settingsService: SettingsService) { }
}
