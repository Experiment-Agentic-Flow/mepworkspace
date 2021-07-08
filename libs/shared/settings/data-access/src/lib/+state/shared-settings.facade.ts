import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { sharedSettingsQuery} from './shared-settings.selectors';
import * as sharedSettingsActions from './shared-settings.actions';
import { SharedSettingsPartialState } from './shared-settings.reducer';
import { UserAppData } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class SharedSettingsFacade {
  constructor(private store: Store<SharedSettingsPartialState>) {}

  userAppData$ = this.store.select(sharedSettingsQuery.getUserAppData);
  userAppDataLoaded$ = this.store.select(sharedSettingsQuery.getUserAppDataLoaded);
  canvasSettings$ = this.store.select(sharedSettingsQuery.getCanvasSettings);
  polarSettings$ = this.store.select(sharedSettingsQuery.getPolarSettings);

  //user selected symbol points
  selectedSymbolPointIds$ = this.store.select(sharedSettingsQuery.getSelectedSymbolPointIds);
  LoadSelectedSymbolPointIds$ = this.store.select(sharedSettingsQuery.getSelectedSymbolPointIdsStatus);

  updatedSymbolPointIds$ = this.store.select(sharedSettingsQuery.updatedSymbolPointIds);
  LoadUpdatedSymbolPointIdsStatus$ = this.store.select(sharedSettingsQuery.updatedSymbolPointIdsStatus);

  loadUserAppSettings() {
    this.store.dispatch(sharedSettingsActions.LoadUserAppSettings());
  }

  saveUserAppSettings(data: UserAppData) {
    this.store.dispatch(sharedSettingsActions.SaveUserAppSettings({payload: data}));
  }

  public loadSelectedSymbolPointIds(){
    this.store.dispatch(sharedSettingsActions.LoadSelectedSymbolPointIds());
  }

  public saveSelectedSymbolPointIds(data: any[]){
    this.store.dispatch(sharedSettingsActions.LoadUpdatedSymbolPointIds({payload: data}));
  }
}
