import { Injectable, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, LaborUnits, MeasurementSystem, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Store } from '@ngrx/store';
import { map, Observable } from 'rxjs';
import { estimatesQuery } from '../+state/estimates.selectors';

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
  readonly selectedEstimateId: Signal<string>;
  selectedEstimate$: Observable<Estimate>;
  readonly selectedEstimate: Signal<Estimate>;
  selectedSubJob$: Observable<SubJob>;
  selectedSubJob: Signal<SubJob>;
  laborUnits$: Observable<LaborUnits>;
  selectedEstimateProjectId$: Observable<string>;
  currency$: Observable<string>;
  readonly loaded: Signal<boolean>;
  readonly currency: Signal<string>;
  isMetric$: Observable<boolean>;
  selectedEstimateMeasurementSystem$: Observable<MeasurementSystem>;
  readonly selectedEstimateIndustry: Signal<DiscriminatorIndustry>;

  constructor(private store: Store) {
    this.selectedEstimateId$ = store.select(estimatesQuery.getSelectedId);
    this.selectedEstimateId = toSignal(this.selectedEstimateId$);
    this.selectedEstimate$ = store.select(estimatesQuery.getSelectedEstimate);
    this.selectedEstimate = toSignal(this.selectedEstimate$);
    this.selectedSubJob$ = store.select(estimatesQuery.getSelectedSubJob);
    this.selectedSubJob = toSignal(this.selectedSubJob$);
    this.currency = toSignal(this.store.select(estimatesQuery.getCurrency));
    this.currency$ = this.store.select(estimatesQuery.getCurrency);

    this.selectedEstimateIndustry = toSignal(this.store.select(estimatesQuery.getIndustry));

    this.loaded = toSignal(this.store.select(estimatesQuery.getLoaded));

    this.laborUnits$ = this.selectedEstimate$.pipe(
      map((selectedEstimate) =>
        !selectedEstimate?.laborUnits || selectedEstimate.laborUnits == LaborUnits.UKLabour
          ? LaborUnits.TrimbleLabor
          : selectedEstimate.laborUnits
      )
    );
    this.selectedEstimateProjectId$ = store.select(estimatesQuery.getSelectedEstimateProjectId);
    this.isMetric$ = store.select(estimatesQuery.getIsMetric);
    this.selectedEstimateMeasurementSystem$ = store.select(estimatesQuery.getSelectedEstimateMeasurementSystem);
  }

  editEstimate(estimate: Estimate) {
    this.store.dispatch(EstimateActions.updateSelectedEstimate({ estimate }));
  }

  clearSelectedEstimate() {
    this.store.dispatch(EstimateActions.clearSelectedEstimate());
  }

  clearSelectedSubJob() {
    this.store.dispatch(EstimateActions.clearSelectedSubJob());
  }

  loadAllEstimatesInfo(userProjects: ProjectResponse[]) {
    this.store.dispatch(EstimateActions.loadAllEstimatesInfo({ userProjects }));
  }

  selectEstimate(estimate: Estimate) {
    this.store.dispatch(EstimateActions.selectEstimate({ estimate }));
  }

  selectSubJob(subJob: SubJob) {
    this.store.dispatch(EstimateActions.selectSubJob({ subJob }));
  }

  updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.store.dispatch(EstimateActions.updateEstimateItemsScale({ drawingId, scaleMultiplierRatio }));
  }

  updateSelectedEstimate(estimate: Estimate) {
    this.store.dispatch(EstimateActions.updateSelectedEstimate({ estimate }));
  }
}
