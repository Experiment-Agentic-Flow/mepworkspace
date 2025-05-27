import { Signal } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Estimate, LaborUnits, MeasurementSystem, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Observable } from 'rxjs';

/**
 * `EstimatesApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class EstimatesApi {
  /**
   * The id of the estimate that is currently selected
   * */
  selectedEstimateId$: Observable<string>;
  selectedEstimateId: Signal<string>;
  selectedEstimate$: Observable<Estimate>;
  selectedSubJob$: Observable<SubJob>;
  selectedSubJob: Signal<SubJob>;
  laborUnits$: Observable<LaborUnits>;
  selectedEstimateProjectId$: Observable<string>;
  isMetric$: Observable<boolean>;
  selectedEstimateMeasurementSystem$: Observable<MeasurementSystem>
  selectedEstimateIndustry: Signal<DiscriminatorIndustry>;
  currency: Signal<string>;
  currency$: Observable<string>;
  abstract readonly loaded: Signal<boolean>;
  abstract editEstimate(estimate: Estimate);
  abstract clearSelectedEstimate();
  abstract loadAllEstimatesInfo(userProjects: ProjectResponse[]);
  abstract updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number);
}
