import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { StateService } from '@hcworkspace/shared/legacy/utils-common';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

@Injectable({
  providedIn: 'root',
})
export class UtilsCommonStateService extends StateService {
  featureFlagData$: Observable<FeatureToggleData>;

  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
  }
}
