import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { StateService } from '@hcworkspace/shared/legacy/utils-common';
import { Observable } from 'rxjs';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';

@Injectable({
  providedIn: 'root',
})
export class UtilsCommonStateService extends StateService {
  featureFlagData$: Observable<FeatureToggleData>;

  constructor(private featureFlagsFacade: FeatureFlagsFacade) {
    super();
    this.featureFlagData$ = this.featureFlagsFacade.featureFlagData$;
  }
}
