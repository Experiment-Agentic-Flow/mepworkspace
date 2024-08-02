import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StateService } from '@hcworkspace/hcui/mcaa/feature';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class McaaFeatureStateService extends StateService {
  featureFlagData$: Observable<FeatureToggleData>;

  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
  }
}
