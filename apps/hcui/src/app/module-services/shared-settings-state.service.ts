import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { StateService } from '@hcworkspace/shared/settings/feature';
@Injectable({
  providedIn: 'root'
})
export class SharedSettingsStateService extends StateService {
  userAppData$: Observable<any>;
  userAppDataLoaded$: Observable<boolean>;

  constructor(
    private applicationSettingsFacade: ApplicationSettingsFacade
  ) {
    super();
    this.userAppData$ = this.applicationSettingsFacade.userAppData$;
    this.userAppDataLoaded$ = this.applicationSettingsFacade.userAppDataLoaded$;
  }
  loadUserAppSettings(){
    this.applicationSettingsFacade.loadUserAppSettings();
  }
  saveUserAppSettings(UserSettings){
    this.applicationSettingsFacade.saveUserAppSettings(UserSettings);
  }
  
}
