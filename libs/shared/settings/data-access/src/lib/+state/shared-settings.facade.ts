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
  selectedSymbolPoints$ = this.store.select(sharedSettingsQuery.getSelectedSymbolPoints);
  LoadSelectedSymbolPoints$ = this.store.select(sharedSettingsQuery.getSelectedSymbolPointsStatus);

  updatedSymbolPoints$ = this.store.select(sharedSettingsQuery.updatedSymbolPoints);
  LoadUpdatedSymbolPointsStatus$ = this.store.select(sharedSettingsQuery.updatedSymbolPointsStatus);

  loadUserAppSettings() {
    this.store.dispatch(sharedSettingsActions.LoadUserAppSettings());
  }

  saveUserAppSettings(data: UserAppData) {
    this.store.dispatch(sharedSettingsActions.SaveUserAppSettings({payload: data}));
  }

  public loadSelectedSymbolPoints(){
    debugger
    this.store.dispatch(sharedSettingsActions.LoadSelectedSymbolPoints());
  }

  public saveSelectedSymbolPoints(data: any[]){
    this.store.dispatch(sharedSettingsActions.LoadUpdatedSymbolPoints({payload: data}));
  }
}
