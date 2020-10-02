import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';
import { StateService } from '@hcworkspace/utils-common';
import { HideSystemsService } from '../services/hide-systems.service';

@Injectable({
  providedIn: 'root'
})
export class UtilsCommonStateService extends StateService {
  constructor(private licenseFacade: LicenseFacade, private hideSystemsService: HideSystemsService) {
    super();
  }

  findFeatureFlag(featureFlagName: string): Observable<boolean> {
    return this.licenseFacade.findFeatureFlag(featureFlagName);
  }

  checkHideSystems(): Observable<boolean> {
    return this.hideSystemsService.checkHideSystems();
  }
}
