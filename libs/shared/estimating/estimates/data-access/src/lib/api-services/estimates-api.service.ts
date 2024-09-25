import { Injectable } from '@angular/core';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Store } from '@ngrx/store';
import { map, Observable } from 'rxjs';
import { estimatesQuery } from '../+state/estimates.selectors';
import { Estimate, LaborUnits, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesFacade } from '../+state/estimates.facade';

/**
 * `EstimatesApiService`
 * Implements the EstimatesApi interface that provides access to estimates related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the EstimatesApi. It is not intended to be used directly.
 * Consumers should instead inject the EstimatesApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class EstimatesApiService implements EstimatesApi {
  selectedEstimateId$: Observable<string>;
  selectedEstimate$: Observable<Estimate>;
  selectedSubJob$: Observable<SubJob>;
  laborUnits$: Observable<LaborUnits>;

  constructor(
    store: Store,
    public estimatesfacade: EstimatesFacade
  ) {
    this.selectedEstimateId$ = store.select(estimatesQuery.getSelectedId);
    this.selectedEstimate$ = store.select(estimatesQuery.getSelectedEstimate);
    this.selectedSubJob$ = store.select(estimatesQuery.getSelectedSubJob);
    this.laborUnits$ = this.selectedEstimate$.pipe(
      map((selectedEstimate) =>
        !selectedEstimate?.laborUnits || selectedEstimate.laborUnits == LaborUnits.UKLabour
          ? LaborUnits.TrimbleLabor
          : selectedEstimate.laborUnits
      )
    );
  }

  editEstimate(estimate: Estimate) {
    this.estimatesfacade.editEstimate(estimate);
  }

  clearSelectedEstimate() {
    this.estimatesfacade.clearSelectedEstimate();
  }
}
