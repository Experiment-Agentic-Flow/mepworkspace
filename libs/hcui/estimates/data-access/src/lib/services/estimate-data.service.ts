import { inject, Injectable } from '@angular/core';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { HcuiMcaaApi } from '@hcworkspace/hcui/mcaa/api';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { FeatureFlags } from '../estimates-flags';

@Injectable({
  providedIn: 'root',
})
export class EstimateDataService {
  private featureFlagsApi = inject(FeatureFlagsApi);
  private mcaaApi = inject(HcuiMcaaApi);

  isValidMcaaToken(estimate: Estimate): boolean {
    return estimate.laborUnits === LaborUnits.MCAALabor ?
      (!this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_UKLicense)() &&
        this.mcaaApi.mcaaAuthDetails().mcaaTokenExpired === false) :
      true;
  }
}
