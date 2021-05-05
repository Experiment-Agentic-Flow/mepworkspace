import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { StateService } from '@hcworkspace/utils-common';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root'
})
export class UtilsCommonStateService extends StateService {
  featureFlagData$: Observable<FeatureToggleData>;

  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
  }
}
