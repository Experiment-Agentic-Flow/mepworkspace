import { Injectable } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';
import { Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

import * as SupplyActions from './supply.actions';
import * as SupplyFeature from './supply.reducer';
import * as SupplySelectors from './supply.selectors';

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
  fetchedSystemEarthingOptions$ = this.store.pipe(select(SupplySelectors.fetchedSystemEarthingOptions));
  fetchedNominalThreePhaseVoltageOptions$ = this.store.pipe(select(SupplySelectors.fetchedNominalThreePhaseVoltageOptions));
  fetchedNominalSinglePhaseVoltageOptions$ = this.store.pipe(select(SupplySelectors.fetchedNominalSinglePhaseVoltageOptions));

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

  static isThreePhase(phase: Phase): boolean {
    // Phase correspondence: SingleA -> 1, SingleB -> 2, SingleC -> 3, Three -> 4. Thus, if phase is 4 then it is three phase.
    return Phase[phase] === "Three";
  }
}
