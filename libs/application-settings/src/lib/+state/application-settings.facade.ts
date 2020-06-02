import { Injectable } from '@angular/core';
import { Store, select } from '@ngrx/store';
import { ApplicationSettingsPartialState } from './application-settings.reducer';
import { applicationSettingsQuery } from './application-settings.selector';
import { take } from 'rxjs/operators';
import { CompanySettings, EstimateTakeOffItemsPickWindow, UserAppDataViewModel } from '@hcworkspace/data-models/estimate-models';
import { LoadCompanySettings, BuildCompanySettings, ClearCompanySettings, SaveUserAppSettings, LoadUserAppSettings } from './application-settings.actions';

@Injectable({
  providedIn: 'root'
})
export class ApplicationSettingsFacade {

  constructor(private store: Store<ApplicationSettingsPartialState>) {}

  companySettings$ = this.store.select(applicationSettingsQuery.getCompanySettings);
  isCompanySettingsPending$ = this.store.select(applicationSettingsQuery.getCompanySettingsPending);
  region$ = this.store.select(applicationSettingsQuery.getRegion);
  userAppData$ = this.store.pipe(select(applicationSettingsQuery.getUserAppData));
  userAppDataLoaded$ = this.store.pipe(select(applicationSettingsQuery.getUserAppDataLoaded));


  loadCompanySettings(accountId: string) {
    this.companySettings$.pipe(take(1)).subscribe(companySettings => {
      if (companySettings.region == null) {
        //load settings from service only when state value is null
        this.store.dispatch(new LoadCompanySettings(accountId));
      }
    });
  }

  addCompanySettings(companySettings: CompanySettings) {
    this.store.dispatch(new BuildCompanySettings(companySettings));
  }

  clearCompanySettings(customerId:string) {
    this.store.dispatch(new ClearCompanySettings(customerId));
  }

  loadUserApp() {
    this.store.dispatch(new LoadUserAppSettings());
  }

  saveUserAppSettings(data: UserAppDataViewModel) {
    this.store.dispatch(new SaveUserAppSettings(data));
  }

  // Uncomment If needed
  // saveEstimateTakeOffItemsPickWindow(data: EstimateTakeOffItemsPickWindow) {
  //   this.userAppData$.subscribe(userAppData => {
  //     if (!userAppData.value) {
  //       userAppData.value = { estimateTakeoffItemsPickWindow: undefined, settings: {} };
  //     }

  //     userAppData.value.estimateTakeoffItemsPickWindow = data;
  //     this.saveUserAppSettings(userAppData);
  //   })
  // }

  setUserSetting(section: string, key: string, value: any) {
    this.userAppData$.subscribe(userAppData => {
      if (!userAppData.value) {
        userAppData.value = { estimateTakeoffItemsPickWindow: undefined, settings: {} };
      }

      if (!userAppData.value.settings[section])
        userAppData.value.settings[section] = {};

      userAppData.value.settings[section][key] = value;

      this.saveUserAppSettings(userAppData);
    })
  }

  getUserSetting(section: string, key: string) : any {
    let returnValue = null;

    if (!section || ! key)
      return null;

    this.userAppData$.subscribe(userAppData => {
      if (!userAppData.value || !userAppData.value.settings) {
        returnValue = undefined;
      }
      else {
        if (!userAppData.value.settings[section])
          returnValue = undefined;
        else
          returnValue = userAppData.value.settings[section][key];
      }
    });

    return returnValue;
    }
}
