import { EstimateLineItemBreakdown, FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';

export abstract class CloseoutStateService {
  abstract hideSystems$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract selectedEstimateId$: Observable<string>;
  abstract featureWbs$: Observable<boolean>;
  abstract totalLabor$: Observable<number>;
  abstract totalPrice$: Observable<number>;
  abstract drawingBreakdowns$: Observable<EstimateLineItemBreakdown[]>;
  abstract wbsBreakdowns$: Observable<EstimateLineItemBreakdown[]>;

  abstract exportEstimate(selectedEstimateId: Estimate);
  abstract loadTotalLaborFromEstimateLineItem(selectedEstimateId: string);
  abstract loadTotalPriceFromEstimateLineItem(selectedEstimateId: string);
  abstract loadLaborDetailFromEstimateLineItem(selectedEstimateId: string);
}
