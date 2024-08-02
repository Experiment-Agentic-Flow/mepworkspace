import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/mcaa/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class McaaFeatureStateService extends StateService {
  featureFlagData$: Observable<FeatureToggleData>;

  constructor( private featureFlagsApi: FeatureFlagsApi,) {
    super();
    this.featureFlagData$ = this.featureFlagsApi.featureFlagData$;
  }
}
