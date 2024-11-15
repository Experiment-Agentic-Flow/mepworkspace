import { Injectable, Signal } from '@angular/core';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Store } from '@ngrx/store';
import { map, Observable } from 'rxjs';
import { estimatesQuery } from '../+state/estimates.selectors';
import { Estimate, LaborUnits, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { toSignal } from '@angular/core/rxjs-interop';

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
  selectedEstimateProjectId$: Observable<string>;
  readonly loaded: Signal<boolean>;

  constructor(private store: Store) {
    this.selectedEstimateId$ = store.select(estimatesQuery.getSelectedId);
    this.selectedEstimate$ = store.select(estimatesQuery.getSelectedEstimate);
    this.selectedSubJob$ = store.select(estimatesQuery.getSelectedSubJob);
   
    this.loaded = toSignal(this.store.select(estimatesQuery.getLoaded));

    this.laborUnits$ = this.selectedEstimate$.pipe(
      map((selectedEstimate) =>
        !selectedEstimate?.laborUnits || selectedEstimate.laborUnits == LaborUnits.UKLabour
          ? LaborUnits.TrimbleLabor
          : selectedEstimate.laborUnits
      )
    );
    this.selectedEstimateProjectId$ = store.select(estimatesQuery.getSelectedEstimateProjectId);
  }

  editEstimate(estimate: Estimate) {
    this.store.dispatch(EstimateActions.editEstimate({ estimate }));
  }

  clearSelectedEstimate() {
    this.store.dispatch(EstimateActions.clearSelectedEstimate());
  }
}
