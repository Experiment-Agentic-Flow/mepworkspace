import { Injectable } from '@angular/core';
import {
  CASettings,
  LCCHSettings,
  Region,
  RegionalSettings,
  UKSettings,
  USSettings,
} from '@hcworkspace/data-models/estimate-models';
import { Observable, of } from 'rxjs';

/**
 * @deprecated Regional settings are not being used and will be completely removed at a later point
 */
@Injectable({
  providedIn: 'root',
})
export class RegionalSettingsService {
  constructor() {
  }

  /**
   * @deprecated
   */
  public buildSettings(region: Region, existingRegionSettings: RegionalSettings = null): Observable<any> {
    //if you are in the edit mode, return the existing regional settings
    if (existingRegionSettings) {
      return of(existingRegionSettings);
    }
    //else follow the flow of creating new settings.
    switch (region) {
      case 'UK': {
        return of(new UKSettings());
      }
      case 'CH': {
        return of(new LCCHSettings());
      }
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
