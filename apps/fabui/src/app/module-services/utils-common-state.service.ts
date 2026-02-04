import { Injectable, inject } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { StateService } from '@hcworkspace/shared/legacy/utils-common';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UtilsCommonStateService extends StateService {
  featureFlagData$: Observable<FeatureToggleData>;

  private readonly featureFlagsApi = inject(FeatureFlagsApi);

  constructor() {
    super();
    this.featureFlagData$ = this.featureFlagsApi.featureFlagData$;
  }
}
