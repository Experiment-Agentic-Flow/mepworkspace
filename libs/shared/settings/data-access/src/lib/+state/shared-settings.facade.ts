import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { sharedSettingsQuery} from './shared-settings.selectors';
import * as sharedSettingsActions from './shared-settings.actions';
import { SharedSettingsPartialState } from './shared-settings.reducer';
import { UserAppData } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class SharedSettingsFacade {
  constructor(private store: Store<SharedSettingsPartialState>) {}

  userAppAndCustomerData$ = this.store.select(sharedSettingsQuery.getUserAppAndCustomerData);
  userAppAndCustomerDataLoaded$ = this.store.select(sharedSettingsQuery.getUserAppAndCustomerDataLoaded);
  canvasSettings$ = this.store.select(sharedSettingsQuery.getCanvasSettings);
  polarSettings$ = this.store.select(sharedSettingsQuery.getPolarSettings);

  selectedSymbolPointIds$ = this.store.select(sharedSettingsQuery.getSelectedSymbolPointIds);
  LoadSelectedSymbolPointIds$ = this.store.select(sharedSettingsQuery.getSelectedSymbolPointIdsStatus);

  updatedSymbolPointIds$ = this.store.select(sharedSettingsQuery.updatedSymbolPointIds);
  LoadUpdatedSymbolPointIdsStatus$ = this.store.select(sharedSettingsQuery.updatedSymbolPointIdsStatus);

  loadSettings() {
    this.store.dispatch(sharedSettingsActions.LoadSettings());
  }

  saveSettings(data: UserAppData) {
    this.store.dispatch(sharedSettingsActions.SaveSettings({payload: data}));
  }

  public loadSelectedSymbolPointIds(){
    this.store.dispatch(sharedSettingsActions.LoadSelectedSymbolPointIds());
  }

  public saveSelectedSymbolPointIds(data: any[]){
    this.store.dispatch(sharedSettingsActions.LoadUpdatedSymbolPointIds({payload: data}));
  }
}
