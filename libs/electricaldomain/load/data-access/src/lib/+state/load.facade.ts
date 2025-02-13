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
  supplySecondaryV1Actual$ = this.store.pipe(select(LoadSelectors.supplySecondaryV1Actual));
  voltageDropLimitPercentage$ = this.store.pipe(select(LoadSelectors.voltageDropLimitPercentage));
  connectionType$ = this.store.pipe(select(LoadSelectors.connectionType));
  connectionTypeOptions$ = this.store.pipe(select(LoadSelectors.connectionTypeOpts));

  //=============================================================================================================================

  hasDetailsValidationErrorsSignal = this.store.selectSignal(LoadSelectors.selectHasDetailsValidationErrors);
  hasConnectionValidationErrorsSignal = this.store.selectSignal(LoadSelectors.selectHasConnectionValidationErrors);
  hasVoltageDropValidationErrorsSignal = this.store.selectSignal(LoadSelectors.selectHasVoltageDropValidationErrors);
  
  applyEnabledSignal = this.store.selectSignal(LoadSelectors.isApplyEnabled);
  applyingSignal = this.store.pipe(select(LoadSelectors.selectIsApplying));

  //=============================================================================================================================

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

// =======================================================================================================================================

// updateDetailsValidationErrors(isValid: boolean, validationGroup:string, controlName: string): void {
//   if (isValid) {
//     this.store.dispatch(DetailsActions.detailsValid({ validationGroup: validationGroup, controlName: controlName }));
//   }
//   else {
//     this.store.dispatch(DetailsActions.detailsInvalid({ validationGroup: validationGroup, controlName: controlName }));
//   }
// }

// updateConnectionValidationErrors(isValid: boolean, validationGroup:string, controlName: string): void {
//   if (isValid) {
//     this.store.dispatch(ConnectionActions.connectionValid({ validationGroup: validationGroup, controlName: controlName }));
//   }
//   else {
//     this.store.dispatch(ConnectionActions.connectionInvalid({ validationGroup: validationGroup, controlName: controlName }));
//   }
// }

// updateGroupingValidationErrors(isValid: boolean, validationGroup:string, controlName: string): void {
//   if (isValid) {
//     this.store.dispatch(VoltageDropActions.voltageDropValid({ validationGroup: validationGroup, controlName: controlName }));
//   }
//   else {
//     this.store.dispatch(VoltageDropActions.voltageDropInvalid({ validationGroup: validationGroup, controlName: controlName }));
//   }
// }

updateDetailsValidationErrors(isValid: boolean, validationGroup:string, validationName: string): void {
  this.store.dispatch(
    LoadActions.validityChecked({ 
      isValid: isValid, validationSection: 'Details', validationGroup: validationGroup, validationName: validationName })
  );
}

updateConnectionValidationErrors(isValid: boolean, validationGroup:string, validationName: string): void {
  this.store.dispatch(
    LoadActions.validityChecked({ 
      isValid: isValid, validationSection: 'Connection', validationGroup: validationGroup, validationName: validationName })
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

  
  UpdateDesignCurrent(designCurrent: number){
    this.store.dispatch(LoadActions.setCurrent({ current: designCurrent }));
  }

  UpdatePowerFactor(powerFactor: number){
    this.store.dispatch(LoadActions.setPowerFactor({ powerFactor: powerFactor }));
  }

  UpdateThirdHarmonic(thirdHarmonic: number) {
    this.store.dispatch(LoadActions.setThirdHarmonic({ thirdHarmonic: thirdHarmonic }));
  }

  UpdateTruePower(truePower: number){
    this.store.dispatch(LoadActions.setTruePower({ truePower: truePower }));
  }

// =======================================================================================================================================
}
