import { Injectable, inject } from '@angular/core';
import { Store, select } from '@ngrx/store';

import * as LoadActions from './load.actions';
import * as LoadSelectors from './load.selectors';
import { ElectricalConnectionType } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Injectable()
export class LoadFacade {
  private readonly store = inject(Store);

  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  fetchedProjectId$ = this.store.pipe(select(LoadSelectors.fetchedProjectId));
  fetchedLoadId$ = this.store.pipe(select(LoadSelectors.fetchedLoadId));
  isLoaded$ = this.store.pipe(select(LoadSelectors.isLoaded));
  fetchedLoad$ = this.store.pipe(select(LoadSelectors.fetchedLoad));
  fetchedRegulation$ = this.store.pipe(select(LoadSelectors.fetchedRegulation));
  fetchedLoadTypeOptions$ = this.store.pipe(select(LoadSelectors.fetchedLoadTypeOptions));
  fetchedLoadingOptions$ = this.store.pipe(select(LoadSelectors.fetchedLoadingSettingsOptions));
  is30mARcdRequired$ = this.store.pipe(select(LoadSelectors.is30mARcdRequired));
  isAfddRequired$ = this.store.pipe(select(LoadSelectors.isAfddRequired));
  earthFaultDisconnectionTimeOptions$ = this.store.pipe(select(LoadSelectors.earthFaultDisconnectionTimeOptions));
  diversityOptions$ = this.store.pipe(select(LoadSelectors.diversityOptions));
  cableSizingOptions$ = this.store.pipe(select(LoadSelectors.cableSizingOptions));
  voltageDropOptions$ = this.store.pipe(select(LoadSelectors.voltageDropOptions));
  truePowerOptions$ = this.store.pipe(select(LoadSelectors.truePowerOptions));
  voltageDrop$ = this.store.pipe(select(LoadSelectors.voltageDrop));
  voltageDropLocalMinVoltageDecimalPlacesSignal = this.store.selectSignal(LoadSelectors.voltageDropLocalMinVoltageDecimalPlaces);
  supplySecondaryV1Actual$ = this.store.pipe(select(LoadSelectors.supplySecondaryV1Actual));
  voltageDropLimitPercentage$ = this.store.pipe(select(LoadSelectors.voltageDropLimitPercentage));
  connectionType$ = this.store.pipe(select(LoadSelectors.connectionType));
  connectionTypeOptions$ = this.store.pipe(select(LoadSelectors.connectionTypeOpts));
  isCalculationInExecution$ = this.store.pipe(select(LoadSelectors.isCalculationInExecution));

  hasDetailsValidationErrorsSignal = this.store.selectSignal(LoadSelectors.selectHasDetailsValidationErrors);
  hasConnectionValidationErrorsSignal = this.store.selectSignal(LoadSelectors.selectHasConnectionValidationErrors);
  hasVoltageDropValidationErrorsSignal = this.store.selectSignal(LoadSelectors.selectHasVoltageDropValidationErrors);
  
  inputEnabledSignal = this.store.selectSignal(LoadSelectors.isInputEnabled);
  applying$ = this.store.pipe(select(LoadSelectors.isApplying));
  applyEnabledSignal = this.store.selectSignal(LoadSelectors.isApplyEnabled);

  updateConnectionType(connectionType: ElectricalConnectionType): void {
    this.store.dispatch(LoadActions.setConnectionType({ connectionType }));
  }

  updateUseGlobalLimit(useGlobalLimit: boolean): void {
    //console.log("Called the \"setUseGlobalLimit\" action");
    this.store.dispatch(LoadActions.setUseGlobalLimit({ useGlobalLimit }));
  }

  updateLimitPercentage(limitPercentage: number): void {
    //console.log("Called the \"setLimitPercentage\" action");
    this.store!.dispatch(LoadActions.setLimitPercentage({ limitPercentage: limitPercentage }));
  }

  updateDetailsValidationErrors(isValid: boolean, validationGroup:string, validationName: string): void {
    this.store.dispatch(
      LoadActions.validityChecked({ 
        isValid: isValid, validationSection: 'Details', validationGroup: validationGroup, validationName: validationName })
    );
  }

  updateVoltageDropValidationErrors(isValid: boolean, validationGroup:string, validationName: string): void {
    this.store.dispatch(
      LoadActions.validityChecked({ 
        isValid: isValid, validationSection: 'VoltageDrop', validationGroup: validationGroup, validationName: validationName })
    );
  }

  updateDiversityFactor(diversityFactor: number): void {
    this.store.dispatch(LoadActions.setDiversityFactor({ diversityFactor: diversityFactor }));
  }
  
  updateDesignCurrent(designCurrent: number){
    this.store.dispatch(LoadActions.setCurrent({ current: designCurrent }));
  }

  updatePowerFactor(powerFactor: number){
    this.store.dispatch(LoadActions.setPowerFactor({ powerFactor: powerFactor }));
  }

  updateThirdHarmonic(thirdHarmonic: number) {
    this.store.dispatch(LoadActions.setThirdHarmonic({ thirdHarmonic: thirdHarmonic }));
  }

  updateTruePower(truePower: number) {
    this.store.dispatch(LoadActions.setTruePower({ truePower: truePower }));
  }

  updateLengthToFirstFitting(lengthToFirstFitting: number) {
    this.store.dispatch(LoadActions.setLoadTypeLengthToFirstFitting({ lengthToFirstFitting: lengthToFirstFitting }));
  }
}
