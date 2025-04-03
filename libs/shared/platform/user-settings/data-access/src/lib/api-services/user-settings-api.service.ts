import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import * as sharedSettingsActions from '../+state/user-settings.actions';


@Injectable({
  providedIn: 'root',
})
export class UserSettingsApiService implements UserSettingsApi {
  constructor(private store: Store) {}
  updateUserSettings(propertyPath: string, payload: any) {
    this.store.dispatch(sharedSettingsActions.UpdateUserSettings({ propertyPath, payload }));
  }
}
