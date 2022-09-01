import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Observable } from 'rxjs';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { Drawing } from '@hcworkspace/shared/drawings/model';

export abstract class CloseoutStateService {
  abstract allEstimates$: Observable<Estimate[]>;
  abstract currency$: Observable<string>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract hideSystems$: Observable<boolean>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract selectedEstimateId$: Observable<string>;
  abstract estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;
  abstract allDrawings$: Observable<Drawing[]>;

  abstract exportEstimate(selectedEstimateId: Estimate);
  abstract getWorkBreakdownTreeIdColors(treeIds: string[]): Observable<{ treeId: string; color: string }[]>;
}
