import { Injectable, Signal, computed, inject } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Discriminator } from '@hcworkspace/shared/application-settings/model';

@Injectable({ providedIn: 'root' })
export class TakeoffToolbarItemsService {
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly estimatesApi = inject(EstimatesApi);

  readonly showHvacTakeoff: Signal<boolean> = computed(() => {
    const hvacIndustryEnabled = this.featureFlagsApi.getFlagStatus('TruEst_HVAC');
    const estimate = this.estimatesApi.selectedEstimate();
    return hvacIndustryEnabled() && !!estimate && estimate?.industry === Industry.HVAC;
  });

  readonly showAssembliesTakeoff: Signal<boolean> = computed(() => {
    const estimate = this.estimatesApi.selectedEstimate();
    return !!estimate && estimate?.industry !== Industry.HVAC;
  });

  readonly showEstimateAssembliesTakeoff: Signal<boolean> = computed(() => {
    const estimate = this.estimatesApi.selectedEstimate();
    return !!estimate && estimate?.industry !== Industry.HVAC;
  });

  readonly showRecommendedTakeoff: Signal<boolean> = computed(() => {
    const estimate = this.estimatesApi.selectedEstimate();
    const recommendedTakeoffEnabled = this.featureFlagsApi.getFlagStatus('TruEst_DEV_RecommendedProducts');
    return recommendedTakeoffEnabled() && !!estimate && estimate?.industry === Industry.Electrical;
  });

  readonly designationsEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus('TruEst_Designations');

  readonly showSpecializedTakeoff: Signal<boolean> = computed(() => {
    const estimate = this.estimatesApi.selectedEstimate();
    const specializedTakeoffEnabled = this.featureFlagsApi.getFlagStatus('TruEst_FeedersBranches');
    return (
      specializedTakeoffEnabled() &&
      !!estimate &&
      (estimate?.region === Discriminator.US || estimate?.region === Discriminator.CA)
    );
  });
}
