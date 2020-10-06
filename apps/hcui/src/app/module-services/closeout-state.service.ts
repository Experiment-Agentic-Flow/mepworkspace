import { CloseoutStateService } from '@hcworkspace/hcui/closeout/feature';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { HideSystemsService } from '../services/hide-systems.service';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/persist';

@Injectable({ providedIn: 'root' })
export class CloseoutStateApiService extends CloseoutStateService {
  featureFlagData$: Observable<FeatureToggleData>;
  hideSystems$: Observable<boolean>;

  constructor(private hideSystemsService: HideSystemsService, private licenseFacade: LicenseFacade) {
    super();
    this.hideSystems$ = this.hideSystemsService.checkHideSystems();
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
  }
}
