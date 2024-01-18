import { Injectable } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as SupplyActions from './supply.actions';
import * as SupplyFeature from './supply.reducer';
import * as SupplySelectors from './supply.selectors';
import { Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Injectable()
export class SupplyFacade {
  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  fetchedProjectId$ = this.store.pipe(select(SupplySelectors.fetchedProjectId));
  fetchedSupplyId$ = this.store.pipe(select(SupplySelectors.fetchedSupplyId));
  fetchedSupply$ = this.store.pipe(select(SupplySelectors.fetchedSupply));
  fetchedPhaseOptions$ = this.store.pipe(select(SupplySelectors.fetchedPhaseOptions));
  fetchedFrequencyOptions$ = this.store.pipe(select(SupplySelectors.fetchedFrequencyOptions));
  isLoaded$ = this.store.pipe(select(SupplySelectors.isLoaded));
  fetchedNominalThreePhaseVoltageOptions$ = this.store.pipe(select(SupplySelectors.fetchedNominalThreePhaseVoltageOptions));
  fetchedNominalSinglePhaseVoltageOptions$ = this.store.pipe(select(SupplySelectors.fetchedNominalSinglePhaseVoltageOptions));
  fetchedPhaseConductorSizingModeOptions$ = this.store.pipe(select(SupplySelectors.fetchedPhaseConductorSizingModeOptions));
  fetchedVoltageDropSettingOptions$ = this.store.pipe(select(SupplySelectors.fetchedVoltageDropSettingOptions));
  fetchedNumberInParallelOptions$ = this.store.pipe(select(SupplySelectors.fetchedNumberInParallelOptions));
  fetchedNumberInParallel$ = this.store.pipe(select(SupplySelectors.fetchedNumberInParallel));
  fetchedSystemEarthingOptions$ = this.store.pipe(select(SupplySelectors.fetchedSystemEarthingOptions));
  fetchedPhaseFaultLevelsOptions$ = this.store.pipe(select(SupplySelectors.fetchedPhaseFaultLevelsOptions));
  fetchedEarthFaultLevelsOptions$ = this.store.pipe(select(SupplySelectors.fetchedEarthFaultLevelsOptions));

  phase$ = this.store.pipe(select(SupplySelectors.phase));

  // "mep-supply-tnsystem" is disabled for the moment, so there is no need to use fetchedTnEarthingSettingOptions
  // fetchedTnEarthingSettingOptions$ = this.store.pipe(select(SupplySelectors.fetchedTnEarthingSettingOptions));

  constructor(private readonly store: Store) {
    this.init();
  }

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  init() {
    this.store.dispatch(SupplyActions.initPage());
  }

  /** Dispatch the SetPhase action */
  updatePhase(phase: Phase) : void {
    console.log("Dispatch setPhase: ", phase);
    this.store.dispatch(SupplyActions.setPhase({phase}));
  }

}
