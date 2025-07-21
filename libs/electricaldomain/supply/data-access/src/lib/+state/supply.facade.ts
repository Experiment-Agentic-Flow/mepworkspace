import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';

import * as SupplyActions from './supply.actions';
import * as SupplySelectors from './supply.selectors';
import * as CommonConstants from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { ElectricalConnectionType, Phase, SpecificPhase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Injectable()
export class SupplyFacade {
  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  fetchedProjectId$ = this.store.pipe(select(SupplySelectors.fetchedProjectId));
  fetchedSupplyId$ = this.store.pipe(select(SupplySelectors.fetchedSupplyId));
  fetchedSupply$ = this.store.pipe(select(SupplySelectors.fetchedSupply));

  fetchedFrequencyOptions$ = this.store.pipe(select(SupplySelectors.fetchedFrequencyOptions));
  isLoaded$ = this.store.pipe(select(SupplySelectors.isLoaded));
  fetchedNominalThreePhaseVoltageOptions$ = this.store.pipe(select(SupplySelectors.fetchedNominalThreePhaseVoltageOptions));
  fetchedNominalSinglePhaseVoltageOptions$ = this.store.pipe(select(SupplySelectors.fetchedNominalSinglePhaseVoltageOptions));
  fetchedPhaseConductorSizingModeOptions$ = this.store.pipe(select(SupplySelectors.fetchedPhaseConductorSizingModeOptions));
  fetchedVoltageDropSettingOptions$ = this.store.pipe(select(SupplySelectors.fetchedVoltageDropSettingOptions));
  fetchedNumberInParallelOptions$ = this.store.pipe(select(SupplySelectors.fetchedNumberInParallelOptions));
  fetchedNumberInParallel$ = this.store.pipe(select(SupplySelectors.fetchedNumberInParallel));
  fetchedSystemEarthingOptions$ = this.store.pipe(select(SupplySelectors.fetchedSystemEarthingOptions));

  connectionType$ = this.store.pipe(select(SupplySelectors.connectionType));
  connectionTypeOptions$ = this.store.pipe(select(SupplySelectors.connectionTypeOptions));
  specificPhase$ = this.store.pipe(select(SupplySelectors.specificPhase));
  specificPhaseOptions$ = this.store.pipe(select(SupplySelectors.specificPhaseOptions));

  nominalSinglePhaseVoltage$ = this.store.pipe(select(SupplySelectors.nominalSinglePhaseVoltage));

  phaseFaultLevels$ = this.store.select(SupplySelectors.phaseFaultLevels);
  phaseFaultLevelsOptions$ = this.store.select(SupplySelectors.phaseFaultLevelsOptions);
  earthFaultLevels$ = this.store.select(SupplySelectors.earthFaultLevels);
  earthFaultLevelsOptions$ = this.store.select(SupplySelectors.earthFaultLevelsOptions);

  hasConnectionAndVoltageValidationErrorsSignal = this.store.selectSignal(SupplySelectors.selectHasConnectionAndVoltageValidationErrors);
  hasFaultConditionsValidationErrorsSignal = this.store.selectSignal(SupplySelectors.selectHasFaultConditionsValidationErrors);
  
  inputEnabledSignal = this.store.selectSignal(SupplySelectors.isInputEnabled);
  isApplyEnabledSignal = this.store.selectSignal(SupplySelectors.isApplyEnabled);
  applying$ = this.store.pipe(select(SupplySelectors.isApplying));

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

  updateConnectionType(connectionType: ElectricalConnectionType) : void {
    this.store.dispatch(SupplyActions.setConnectionType({connectionType}));
  }

  updateSpecificPhase(specificPhase: SpecificPhase): void {
    this.store.dispatch(SupplyActions.setSpecificPhase({specificPhase}));
  }

  updateConnectionAndVoltageValidationErrors(isValid: boolean, validationGroup:string, validationName: string): void {
    this.store.dispatch(
      SupplyActions.validityChecked({ 
        isValid: isValid, validationSection: CommonConstants.ConnectionAndVoltage, validationGroup: validationGroup, validationName: validationName })
    );
  }
  
  updateFaultConditionsValidationErrors(isValid: boolean, validationGroup:string, validationName: string): void {
    this.store.dispatch(
      SupplyActions.validityChecked({ 
        isValid: isValid, validationSection: CommonConstants.FaultConditions, validationGroup: validationGroup, validationName: validationName })
    );
  }
  
  clearFaultConditionsValidationErrors(validationGroup:string): void {
    this.store.dispatch(
      SupplyActions.groupValidityAsserted({ validationSection: CommonConstants.FaultConditions, validationGroup: validationGroup })
    );
  }

  updateNoParallelSupplies(noParallelSupplies: number) {
    this.store.dispatch(SupplyActions.setNumberInParallel({ numberInParallel: noParallelSupplies }));
  }

  update3PhaseVoltage(threePhasevoltage: number) {
    this.store.dispatch(SupplyActions.set3PhaseVoltage({ voltage: threePhasevoltage }));
  }

  update1PhaseVoltage(onePhasevoltage: number) {
    this.store.dispatch(SupplyActions.set1PhaseVoltage({ voltage: onePhasevoltage }));
  }
}
