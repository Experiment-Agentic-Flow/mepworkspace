
import { Observable } from 'rxjs';
import { Estimate, LaborUnits, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { signal } from '@angular/core';
/**
 * `EstimatesApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class EstimatesApi {
  /**
   * The id of the estimate that is currently selected
   * */
  selectedEstimateId$: Observable<string>;
  selectedEstimate$: Observable<Estimate>;
  selectedSubJob$: Observable<SubJob>;
  laborUnits$: Observable<LaborUnits>;
  selectedEstimateProjectId$: Observable<string>;
  readonly loaded = signal<boolean>(false);
  abstract editEstimate(estimate: Estimate);
  abstract clearSelectedEstimate();
}
