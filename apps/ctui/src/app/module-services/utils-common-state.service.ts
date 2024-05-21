import { Injectable } from '@angular/core';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { StateService } from '@hcworkspace/shared/legacy/utils-common';
import { Observable } from 'rxjs';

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
