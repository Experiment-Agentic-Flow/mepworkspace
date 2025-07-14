import { Injectable, Signal, computed, inject } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class TakeoffToolbarItemsService {
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly drawingsApi = inject(DrawingsApi);
  private readonly coreTakeoffFacade = inject(CoreTakeoffFacade);

  readonly showHvacTakeoff: Signal<boolean> = computed(() => {
    const hvacIndustryEnabled = this.featureFlagsApi.getFlagStatus('TruEst_HVAC');
    const estimate = this.estimatesApi.selectedEstimate();
    return hvacIndustryEnabled() && !!estimate && estimate.industry === Industry.HVAC;
  });

  readonly showAssembliesTakeoff: Signal<boolean> = computed(() => {
    const estimate = this.estimatesApi.selectedEstimate();
    return !!estimate && estimate.industry !== Industry.HVAC;
  });

  readonly showEstimateAssembliesTakeoff: Signal<boolean> = computed(() => {
    const estimate = this.estimatesApi.selectedEstimate();
    return !!estimate && estimate.industry !== Industry.HVAC;
  });

  readonly showRecommendedTakeoff: Signal<boolean> = computed(() => {
    const estimate = this.estimatesApi.selectedEstimate();
    const recommendedTakeoffEnabled = this.featureFlagsApi.getFlagStatus('TruEst_DEV_RecommendedProducts');
    return !!estimate && estimate.industry === Industry.Electrical && recommendedTakeoffEnabled();
  });

  readonly designationsEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus('TruEst_Designations');

  readonly isAutoFittingsEnabled: Signal<boolean> = computed(() => {
    const automaticFittingsEnabled = this.featureFlagsApi.getFlagStatus('TruEst_AutomaticFittings');
    const estimate = this.estimatesApi.selectedEstimate();
    const drawing = this.drawingsApi.selectedDrawing();
    const isDrawingSelected = drawing?.id !== estimate?.id;
    const isLengthMeasure = this.coreTakeoffFacade.activeTakeoff()?.measureType === ItemMeasureType.Length;
    return automaticFittingsEnabled() && isDrawingSelected && isLengthMeasure;
  });
}
