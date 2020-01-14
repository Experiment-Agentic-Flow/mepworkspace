import { Region } from '../../+state/license/customer.reducer';
import { UKSettings, USSettings, CASettings } from '../models/company-settings.model';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class RegionalSettingsFactoryService {
  public buildSettings(region: Region): UKSettings | USSettings | CASettings {
    switch (region) {
      case 'UK': {
        let ukSettings = new UKSettings();
        //TODO: take this for the current customer from state
        ukSettings.luckinsIdentifier = '94940055004600E4989D000059DF01070007B70037AAD559';
        return ukSettings;
      }
      case 'US': {
        return new USSettings();
      }
      case 'CA': {
        return new CASettings();
      }
      default: {
        return new USSettings();
      }
    }
  }
}

