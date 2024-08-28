import { Injectable } from '@angular/core';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { StateService } from '@hcworkspace/shared/legacy/utils-common';
import { Observable } from 'rxjs';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class UtilsCommonStateService extends StateService {
  featureFlagData$: Observable<FeatureToggleData>;

  constructor(private featureFlagsApi: FeatureFlagsApi) {
    super();
    this.featureFlagData$ = this.featureFlagsApi.featureFlagData$;
  }
}
