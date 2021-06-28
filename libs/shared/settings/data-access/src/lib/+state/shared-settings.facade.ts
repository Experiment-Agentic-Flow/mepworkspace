import { Injectable } from '@angular/core';

import { Store, Action } from '@ngrx/store';

import { sharedSettingsQuery} from './shared-settings.selectors';
import * as sharedSettingsActions from './shared-settings.actions';
import { SharedSettingsPartialState } from './shared-settings.reducer';

@Injectable()
export class SharedSettingsFacade {
  constructor(private store: Store<SharedSettingsPartialState>) {}

  isScalesLoading$ = this.store.select(sharedSettingsQuery.isScalesLoading);
  allScales$ = this.store.select(sharedSettingsQuery.allScales);
  allScaleCategories$ = this.store.select(sharedSettingsQuery.allScaleCategories);

  public loadScalesSettings() {
    this.store.dispatch(sharedSettingsActions.loadAllScales());
  }
}
