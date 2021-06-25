import { Injectable } from '@angular/core';
import { SharedSettingsFacade } from '@hcworkspace/shared/settings/data-access';
import { Observable } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { StateService } from '@hcworkspace/shared/settings/feature';
@Injectable({
  providedIn: 'root'
})
export class SharedSettingsStateService extends StateService {
  userAppData$: Observable<any>;
  userAppDataLoaded$: Observable<boolean>;
  isScalesLoading$: Observable<boolean>;
  scales$;
  constructor(
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private sharedSettingsFacade: SharedSettingsFacade
  ) {
    super();
    this.userAppData$ = this.applicationSettingsFacade.userAppData$;
    this.userAppDataLoaded$ = this.applicationSettingsFacade.userAppDataLoaded$;
    this.isScalesLoading$ = this.sharedSettingsFacade.isScalesLoading$;
    this.scales$ = this.sharedSettingsFacade.allScales$;
  }

  loadUserAppSettings(){
    this.applicationSettingsFacade.loadUserAppSettings();
  }
  saveUserAppSettings(UserSettings){
    this.applicationSettingsFacade.saveUserAppSettings(UserSettings);
  }

  public loadScales(){
    console.log('Load Scales');
    this.sharedSettingsFacade.loadScalesSettings();
  }

}
