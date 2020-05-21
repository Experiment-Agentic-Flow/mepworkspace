import { Injectable } from '@angular/core';
import { StateService } from 'libs/application-settings/src/lib/application-services/state.service';
import { ApplicationSettingsFacade } from 'libs/application-settings/src/lib/+state/application-settings.facade';

@Injectable({
  providedIn: 'root'
})
export class ApplicationSettingsStateService extends StateService {
  constructor(private appSettingsFacade: ApplicationSettingsFacade) {
    super();
  }

  clearCompanySettings(customerId: string) {
    this.appSettingsFacade.clearCompanySettings(customerId);
  }
}
