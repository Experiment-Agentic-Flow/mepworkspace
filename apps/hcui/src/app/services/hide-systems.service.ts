import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { Injectable } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/persist';

@Injectable({
  providedIn: 'root'
})
export class HideSystemsService {
  constructor(private licenseFacade: LicenseFacade, private applicationSettingsFacade: ApplicationSettingsFacade) {}

  checkHideSystems(): Observable<boolean> {
    return combineLatest([
      this.licenseFacade.featureFlagData$,
      this.applicationSettingsFacade.region$,
      this.applicationSettingsFacade.industry$
    ]).pipe(
      map(([featureData, region, industry]) => {
        if (featureData.TruEst_Hide_Systems) {
          if (region === 'UK' || region === 'CH') {
            return true;
          } else if ((region === 'CA' || region === 'US') && industry === 'Electrical') {
            return true;
          }
        }
        return false;
      })
    );
  }
}
