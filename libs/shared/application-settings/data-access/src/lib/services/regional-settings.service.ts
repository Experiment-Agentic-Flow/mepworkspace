import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import { USSettings, CASettings, Region, RegionalSettings } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root',
})
export class RegionalSettingsService {
  isSwissRegionFeature: boolean;

  public buildSettings(region: Region, existingRegionSettings: RegionalSettings = null): Observable<any> {
    //if you are in the edit mode, return the existing regional settings
    if (existingRegionSettings) {
      return of(existingRegionSettings);
    }
    //else follow the flow of creating new settings.
    switch (region) {
      case 'US': {
        return of(new USSettings());
      }
      case 'CA': {
        return of(new CASettings());
      }
      default: {
        return of(new USSettings());
      }
    }
  }
}
