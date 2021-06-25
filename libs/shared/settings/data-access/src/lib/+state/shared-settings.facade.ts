import { Injectable } from '@angular/core';

import { select, Store, Action } from '@ngrx/store';

import * as fromSharedSettingsDataAccess from './shared-settings.reducer';
import * as SharedSettingsDataAccessSelectors from './shared-settings.selectors';
import * as sharedSettingsActions from './shared-settings.actions';

@Injectable()
export class SharedSettingsFacade {
  constructor(private store: Store<fromSharedSettingsDataAccess.SharedSettingsPartialState>) {}

  dispatch(action: Action) {
    this.store.dispatch(action);
  }

  public loadScalesSettings() {
    this.dispatch(sharedSettingsActions.loadAllScales());
  }
}
