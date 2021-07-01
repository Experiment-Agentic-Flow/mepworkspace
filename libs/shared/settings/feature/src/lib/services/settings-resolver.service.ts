import { Injectable } from '@angular/core';
import { take } from 'rxjs/operators';
import { SharedSettingsFacade} from '@hcworkspace/shared/settings/data-access';

@Injectable({
  providedIn: 'root'
})
export class SettingsResolverService {

  constructor(private sharedSettingsFacade: SharedSettingsFacade) { }

  resolve() {
    this.sharedSettingsFacade.loadUserSettings();
    return this.sharedSettingsFacade.userAppDataLoaded$.pipe(take(1));
  }

}
