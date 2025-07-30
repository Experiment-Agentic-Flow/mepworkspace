import { Injectable, Signal, computed, inject } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';

@Injectable({ providedIn: 'root' })
export class TakeoffToolbarItemsService {
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly estimatesApi = inject(EstimatesApi);
 
  readonly showHvacTakeoff: Signal<boolean> = computed(() => {
    const hvacIndustryEnabled = this.featureFlagsApi.getFlagStatus('TruEst_HVAC');
    const estimate = this.estimatesApi.selectedEstimate();
    
    if(estimate?.industry === null || estimate?.industry === undefined) {
      return false;
    }
    return hvacIndustryEnabled() && !!estimate && estimate.industry === Industry.HVAC;
  });

  readonly showAssembliesTakeoff: Signal<boolean> = computed(() => {
    const estimate = this.estimatesApi.selectedEstimate();
    
    if(estimate?.industry === null || estimate?.industry === undefined) {
      return false;
    }
    return !!estimate && estimate.industry !== Industry.HVAC;
  });

  readonly showEstimateAssembliesTakeoff: Signal<boolean> = computed(() => {
    const estimate = this.estimatesApi.selectedEstimate();
    
    if(estimate?.industry === null || estimate?.industry === undefined) {
      return false;
    }
    return !!estimate && estimate.industry !== Industry.HVAC;
  });

  readonly showRecommendedTakeoff: Signal<boolean> = computed(() => {
    const estimate = this.estimatesApi.selectedEstimate();
    
    if(estimate?.industry === null || estimate?.industry === undefined) {
      return false;
    }
    const recommendedTakeoffEnabled = this.featureFlagsApi.getFlagStatus('TruEst_DEV_RecommendedProducts');
    return recommendedTakeoffEnabled() && !!estimate && estimate.industry === Industry.Electrical;
  });

  readonly designationsEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus('TruEst_Designations');
}
