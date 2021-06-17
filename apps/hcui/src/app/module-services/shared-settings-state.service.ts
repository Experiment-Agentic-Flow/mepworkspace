import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { StateService } from '@hcworkspace/shared/settings/feature';
@Injectable({
  providedIn: 'root'
})
export class SharedSettingsStateService extends StateService {
  userAppData$: Observable<any>;

  constructor(
    private applicationSettingsFacade: ApplicationSettingsFacade
  ) {
    super();
    this.userAppData$ = this.applicationSettingsFacade.userAppData$;
  }
  loadUserAppSettings(){
    this.applicationSettingsFacade.loadUserAppSettings();
  }
  saveUserAppSettings(UserSettings){
    this.applicationSettingsFacade.saveUserAppSettings(UserSettings);
  }
  
}
