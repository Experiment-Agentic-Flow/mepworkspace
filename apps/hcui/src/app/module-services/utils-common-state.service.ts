import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { StateService } from '@hcworkspace/shared/legacy/utils-common';
import { Observable } from 'rxjs';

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
