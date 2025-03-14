import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';

import * as CommonConstants from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { decimalPlaceFormatter, isNumberValid, numberValidationErrorShort } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';
import { BoardDiversityOptions, Diversity, DiversityMode, DiversityOptions } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-db-diversity',
  standalone: true,
  imports: [CommonModule, FormsModule, MatChipsModule, TranslocoDirective],
  templateUrl: './distributionboard-diversity.component.html',
  styleUrls: ['./distributionboard-diversity.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DistributionboardDiversityComponent {
  static validationGroup: string = CommonConstants.Diversity;

  readonly manualDiversityL1InputName: string = CommonConstants.manualDiversityL1;
  readonly manualDiversityL2InputName: string = CommonConstants.manualDiversityL2;
  readonly manualDiversityL3InputName: string = CommonConstants.manualDiversityL3;

  isInputEnabledSignal: Signal<Boolean>;
  
  diversityOptions$: Observable<DiversityOptions | undefined>;
  loadCurrentL1: number | undefined;
  powerFactorL1: number | undefined;
  thirdHarmonicL1: number | undefined;
  
  diversity: Diversity | null = null;
  copyD: Diversity | null = null;

  constructor(private distributionBoardFacade: DistributionBoardFacade, private translocoService: TranslocoService) {

    this.isInputEnabledSignal = distributionBoardFacade.isInputEnabledSignal;

    distributionBoardFacade.diversity$.pipe(takeUntilDestroyed()).subscribe(diversity => {

      console.log("%cdiversity: %o", "background:rgb(235, 248, 248); color: green;", diversity);

      this.diversity = diversity ?? null;

      if(diversity){
        this.copyD = { ...diversity };

        console.log("%cthis.copyD1: %o", "background:rgb(235, 248, 248); color: green;", this.copyD);

        if (diversity.diversityBreakdownByPhase) {
          this.copyD.diversityBreakdownByPhase = { ...diversity.diversityBreakdownByPhase };

          if (diversity.diversityBreakdownByPhase.threePhaseOrSinglePhaseA) {
            this.copyD.diversityBreakdownByPhase.threePhaseOrSinglePhaseA = { ...diversity.diversityBreakdownByPhase.threePhaseOrSinglePhaseA };
          }
          if (diversity.diversityBreakdownByPhase.singlePhaseB) {
            this.copyD.diversityBreakdownByPhase.singlePhaseB = { ...diversity.diversityBreakdownByPhase.singlePhaseB };
          }
          if (diversity.diversityBreakdownByPhase.singlePhaseC) {
            this.copyD.diversityBreakdownByPhase.singlePhaseC = { ...diversity.diversityBreakdownByPhase.singlePhaseC };
          }
        }

        console.log("%cthis.copyD2: %o", "background:rgb(235, 248, 248); color: green;", this.copyD);
      }
    });

    this.diversityOptions$ = distributionBoardFacade.diversityOptions$;

    this.distributionBoardFacade.clearBoardLoadingMethodValidationErrors(DistributionboardDiversityComponent.validationGroup);

    this.setStyles();
  }

  get manualDiversityL1(): number | null {
    return this.copyD?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.manualDiversity ?? null;
  }
  set manualDiversityL1(value: number | null) {
    if (this.copyD?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA) {
      this.copyD.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.manualDiversity = (value !== null) ? value : undefined;
    }
  }

  get manualDiversityL2(): number | null {
    return this.copyD?.diversityBreakdownByPhase?.singlePhaseB?.manualDiversity ?? null;
  }
  set manualDiversityL2(value: number | null) {
    if (this.copyD?.diversityBreakdownByPhase?.singlePhaseB) {
      this.copyD.diversityBreakdownByPhase.singlePhaseB.manualDiversity = (value !== null) ? value : undefined;
    }
  }

  get manualDiversityL3(): number | null {
    return this.copyD?.diversityBreakdownByPhase?.singlePhaseC?.manualDiversity ?? null;
  }
  set manualDiversityL3(value: number | null) {
    if (this.copyD?.diversityBreakdownByPhase?.singlePhaseC) {
      this.copyD.diversityBreakdownByPhase.singlePhaseC.manualDiversity = (value !== null) ? value : undefined;
    }
  }

  setStyles(): void {
    const language = this.translocoService.getActiveLang();
    let diversityPropertyInputWidth: number;
    let manualDiversityItemAlignItems: string;
    switch (language) {
      case 'nl':
      case 'de':
        diversityPropertyInputWidth = 120;
        manualDiversityItemAlignItems = 'stretch';
        break;
      default:
        diversityPropertyInputWidth = 100;
        manualDiversityItemAlignItems = 'baseline';
        break;
    }

    document.documentElement.style.setProperty('--diversity-property-input-width', `${diversityPropertyInputWidth}px`);
    document.documentElement.style.setProperty('--manualdiversity-item-align-items', manualDiversityItemAlignItems);
  }

  getDiversityError(propertyName: string, numberOptions: NumberOptions): string {
    return numberValidationErrorShort(propertyName, numberOptions);
  }

  onManualDiversityL1Editing(model: NgModel, diversityOptions: DiversityOptions): void {

    const manualDiversityL1Options = diversityOptions?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.manualDiversity;

    if (!manualDiversityL1Options) { return; }

    const isValidDiversity = this.isValidDiversity(model.value, manualDiversityL1Options);
 
    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValidDiversity,
      DistributionboardDiversityComponent.validationGroup,
      model.name
    );
  }
  onManualDiversityL1EditComplete(manualDiversityL1: number | null, diversityOptions: DiversityOptions): void {

    const manualDiversityL1Options = diversityOptions?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.manualDiversity;

    if (!manualDiversityL1Options) { return; }

    const isValidDiversity = this.isValidDiversity(manualDiversityL1, manualDiversityL1Options);

    if (!this.diversity || !isValidDiversity) { return; }

    if (this.diversity.lockManualDiversity) {
      this.setManualDiversityForL1L2L3(manualDiversityL1!);      
    }
    else {
      this.distributionBoardFacade.updateManualDiversityL1(manualDiversityL1!);
    }
  }

  onManualDiversityL2Editing(model: NgModel, diversityOptions: DiversityOptions): void {

    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseB?.manualDiversity;

    if (!options) { return; }

    const isValidDiversity = this.isValidDiversity(model.value, options);
 
    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValidDiversity,
      DistributionboardDiversityComponent.validationGroup,
      model.name
    );
  }
  onManualDiversityL2EditComplete(manualDiversityL2: number | null, diversityOptions: DiversityOptions): void {

    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseB?.manualDiversity;

    if (!options) { return; }

    const isValidDiversity = this.isValidDiversity(manualDiversityL2, options);

    if (!this.diversity || !isValidDiversity) { return; }

    this.distributionBoardFacade.updateManualDiversityL2(manualDiversityL2!);
  }

  onManualDiversityL3Editing(model: NgModel, diversityOptions: DiversityOptions): void {

    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseC?.manualDiversity;

    if (!options) { return; }

    const isValidDiversity = this.isValidDiversity(model.value, options);
 
    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValidDiversity,
      DistributionboardDiversityComponent.validationGroup,
      model.name
    );
  }
  onManualDiversityL3EditComplete(manualDiversityL3: number | null, diversityOptions: DiversityOptions): void {

    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseC?.manualDiversity;

    if (!options) { return; }

    const isValidDiversity = this.isValidDiversity(manualDiversityL3, options);

    if (!this.diversity || !isValidDiversity) { return; }

    this.distributionBoardFacade.updateManualDiversityL3(manualDiversityL3!);
  }

  updateDiversityMode(diversityMode: DiversityMode): void {
    this.distributionBoardFacade.updateDiversityMode(diversityMode);
  }

  isValidDiversity(value: number | null, numberOptions: NumberOptions): boolean {
    return isNumberValid(value, numberOptions);
  }

  showL1L2L3(diversityMode: DiversityMode, boardDiversityOptions: BoardDiversityOptions){
    if (diversityMode === DiversityMode.Manual && boardDiversityOptions.manualDiversity!.available) {
      return true;
    }
    else if (diversityMode === DiversityMode.DefineLoad && (boardDiversityOptions.loadCurrent!.available && 
                  boardDiversityOptions.powerFactor!.available &&
                  boardDiversityOptions.thirdHarmonic!.available)) {
      return true;
    }
    return false;
  }

  setManualDiversityForL1L2L3(diversityValue: number): void {
    this.distributionBoardFacade.updateManualDiversityL1(diversityValue);
    this.distributionBoardFacade.updateManualDiversityL2(diversityValue);
    this.distributionBoardFacade.updateManualDiversityL3(diversityValue);
  }

  uiDiversity(value: number, decimalPlaces: number | undefined): number { 
      let uiDiversityValue = decimalPlaceFormatter(value, decimalPlaces);
      return uiDiversityValue;
  }

  disableL2andL3(diversity: Diversity, diversityOptions: DiversityOptions): boolean {
    if(this.checkDiversityAvailableForAll(diversity.diversityMode!, diversityOptions)){
      if(diversity.diversityMode === DiversityMode.Manual){
        return diversity.lockManualDiversity!;
      }
      else if (diversity.diversityMode === DiversityMode.DefineLoad){
        return diversity.lockDefinedLoads!;
      }
      return false;
    }
    else{
      return false;
    }
  }

  lockDiversityChecked(diversity: Diversity): boolean{
    if(diversity.diversityMode === DiversityMode.Manual){
      return diversity.lockManualDiversity!;
    }
    else if(diversity.diversityMode === DiversityMode.DefineLoad){
      return diversity.lockDefinedLoads!;
    }
    return false;
  }

  onlockDiversity(lockDiversity: boolean, diversity: Diversity, diversityOptions: DiversityOptions) {
   if(diversity.diversityMode === DiversityMode.Manual){
      this.onlockManualDiversity(lockDiversity, diversity, diversityOptions);
   }
   else if(diversity.diversityMode === DiversityMode.DefineLoad){
      this.onlockDefinedLoadDiversity(lockDiversity, diversity, diversityOptions);
   }

    this.distributionBoardFacade.clearBoardLoadingMethodValidationErrors(DistributionboardDiversityComponent.validationGroup);
  }

  onlockManualDiversity(lockManualDiversity: boolean, diversity: Diversity, diversityOptions: DiversityOptions){
    this.distributionBoardFacade.updateLockManualDiversity(lockManualDiversity);

    if (!diversity?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.manualDiversity || 
      !diversityOptions?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.manualDiversity) { return; }

    const isValid = this.isValidDiversity(
      this.manualDiversityL1,
      diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.manualDiversity
    );

    const manualDiversityL1: number = 
      isValid ? this.manualDiversityL1! : diversity.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.manualDiversity;

    if (lockManualDiversity) {
      this.setManualDiversityForL1L2L3(manualDiversityL1);
    }
  }

  onlockDefinedLoadDiversity(lockDefinedLoad: boolean, diversity: Diversity, diversityOptions: DiversityOptions){
    this.distributionBoardFacade.updateLockDefinedLoad(lockDefinedLoad);
    if(lockDefinedLoad){
      let loadCurrentUpdated = this.updateLoadCurrent(diversity, diversityOptions);
      let powerFactorUpdated = this.updatePowerFactor(diversity, diversityOptions);
      let thirdHarmonicUpdated = this.updateThirdHarmonic(diversity, diversityOptions);
      this.distributionBoardFacade.updateApplyEnable(loadCurrentUpdated && powerFactorUpdated && thirdHarmonicUpdated);
    }
  }

  updateLoadCurrent(diversity: Diversity, diversityOptions: DiversityOptions): boolean{
    let loadCurrentValue = this.loadCurrentL1;

    if(loadCurrentValue === undefined || loadCurrentValue === null){
      loadCurrentValue = diversity.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.loadCurrent;
    }

    if(this.isValidDiversity(loadCurrentValue!, diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.loadCurrent!)){
      this.setLoadCurrent(loadCurrentValue!);
      return true;
    }

    return false;
  }

  updatePowerFactor(diversity: Diversity, diversityOptions: DiversityOptions): boolean{
    let powerFactorValue = this.powerFactorL1;
    
    if(powerFactorValue === undefined || powerFactorValue === null){
      powerFactorValue = diversity.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.powerFactor;
    }
    
    if(this.isValidDiversity(powerFactorValue!, diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.powerFactor!)){
      this.setPowerFactor(powerFactorValue!);
      return true;
    }

    return false;
  }

  updateThirdHarmonic(diversity: Diversity, diversityOptions: DiversityOptions): boolean{
    let thirdHarmonicValue = this.thirdHarmonicL1;
    
    if(thirdHarmonicValue === undefined || thirdHarmonicValue === null){
      thirdHarmonicValue = diversity.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.thirdHarmonic;
    }
    
    if(this.isValidDiversity(thirdHarmonicValue!, diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.thirdHarmonic!)){
      this.setThirdHarmonic(thirdHarmonicValue!);
      return true;
    }

    return false;
  }

  checkDiversityAvailableForAll(diversityMode: DiversityMode, diversityOptions: DiversityOptions): boolean {
    if(diversityMode === DiversityMode.Manual){
      return (
        diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.manualDiversity?.available! &&
        diversityOptions.diversityBreakdownByPhase!.singlePhaseB!.manualDiversity?.available! &&
        diversityOptions.diversityBreakdownByPhase!.singlePhaseC!.manualDiversity?.available!
      );
    }
    else if(diversityMode === DiversityMode.DefineLoad){
      return (
        diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.loadCurrent?.available! &&
        diversityOptions.diversityBreakdownByPhase!.singlePhaseB!.loadCurrent?.available! &&
        diversityOptions.diversityBreakdownByPhase!.singlePhaseC!.loadCurrent?.available!
      ) && (
        diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.powerFactor?.available! &&
        diversityOptions.diversityBreakdownByPhase!.singlePhaseB!.powerFactor?.available! &&
        diversityOptions.diversityBreakdownByPhase!.singlePhaseC!.powerFactor?.available!
      ) && (
        diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.thirdHarmonic?.available! &&
        diversityOptions.diversityBreakdownByPhase!.singlePhaseB!.thirdHarmonic?.available! &&
        diversityOptions.diversityBreakdownByPhase!.singlePhaseC!.thirdHarmonic?.available!
      );
    }
    return false;
   
  }

  isManualDiversity(diversity: Diversity): boolean {
    if (diversity.diversityMode === DiversityMode.Manual) {
      return true;
    } else {
      return false;
    }
  }

  setLoadCurrent(loadCurrent: number): void {
    this.distributionBoardFacade.updateLoadCurrentL1(loadCurrent);
    this.distributionBoardFacade.updateLoadCurrentL2(loadCurrent);
    this.distributionBoardFacade.updateLoadCurrentL3(loadCurrent);
  }

  setPowerFactor(powerFactor: number): void {
    this.distributionBoardFacade.updatePowerFactorL1(powerFactor);
    this.distributionBoardFacade.updatePowerFactorL2(powerFactor);
    this.distributionBoardFacade.updatePowerFactorL3(powerFactor);
  }

  setThirdHarmonic(thirdHarmonic: number): void {
    this.distributionBoardFacade.updateThirdHarmonicL1(thirdHarmonic);
    this.distributionBoardFacade.updateThirdHarmonicL2(thirdHarmonic);
    this.distributionBoardFacade.updateThirdHarmonicL3(thirdHarmonic);
  }

  onUpdateLoadCurrentL1(event: Event, diversity: Diversity, diversityOptions: DiversityOptions): void {
    this.loadCurrentL1 = (event.target as HTMLInputElement).valueAsNumber;

    // We manually set the loadCurrentL1 HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiDiversity" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiDiversity(this.loadCurrentL1,
      diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.loadCurrent!.decimalPlaces);

    let isValidloadCurrent = this.isValidDiversity(this.loadCurrentL1!, diversityOptions!.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.loadCurrent!);

    if (isValidloadCurrent) {
      if (diversity.lockDefinedLoads) {
        this.setLoadCurrent(this.loadCurrentL1)
      }
      else {
        this.distributionBoardFacade.updateLoadCurrentL1(this.loadCurrentL1);
      }
    }

    this.distributionBoardFacade.updateApplyEnable(isValidloadCurrent);
  }

  onUpdateLoadCurrentL2(event: Event, diversity: Diversity, diversityOptions: DiversityOptions): void {
    let loadCurrentL2 = (event.target as HTMLInputElement).valueAsNumber;

    // We manually set the loadCurrentL2 HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiDiversity" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiDiversity(loadCurrentL2,
      diversityOptions.diversityBreakdownByPhase!.singlePhaseB!.loadCurrent!.decimalPlaces);

    let isValidloadCurrent = this.isValidDiversity(loadCurrentL2, diversityOptions!.diversityBreakdownByPhase!.singlePhaseB!.loadCurrent!);

    if (isValidloadCurrent) {
      if(diversity.lockDefinedLoads){
        this.setLoadCurrent(loadCurrentL2)
      }
      else{
        this.distributionBoardFacade.updateLoadCurrentL2(loadCurrentL2);
      }
    }
    this.distributionBoardFacade.updateApplyEnable(isValidloadCurrent);
  }

  onUpdateLoadCurrentL3(event: Event, diversity: Diversity, diversityOptions: DiversityOptions): void {
    let loadCurrentL3 = (event.target as HTMLInputElement).valueAsNumber;

    // We manually set the loadCurrentL3 HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiDiversity" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiDiversity(loadCurrentL3, 
      diversityOptions.diversityBreakdownByPhase!.singlePhaseC!.loadCurrent!.decimalPlaces);

    let isValidloadCurrent = this.isValidDiversity(loadCurrentL3, diversityOptions!.diversityBreakdownByPhase!.singlePhaseC!.loadCurrent!);

    if (isValidloadCurrent) {
      if(diversity.lockDefinedLoads){
        this.setLoadCurrent(loadCurrentL3)
      }
      else{
        this.distributionBoardFacade.updateLoadCurrentL3(loadCurrentL3);
      }
    }
    this.distributionBoardFacade.updateApplyEnable(isValidloadCurrent);
  }

  onUpdatepowerFactorL1(event: Event, diversity: Diversity, diversityOptions: DiversityOptions): void {
    this.powerFactorL1 = (event.target as HTMLInputElement).valueAsNumber;

    // We manually set the powerFactorL1 HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiDiversity" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiDiversity(this.powerFactorL1,
      diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.powerFactor!.decimalPlaces);

    let isValidPowerFactor = this.isValidDiversity(this.powerFactorL1!, diversityOptions!.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.powerFactor!);

    if (isValidPowerFactor) {
      if (diversity.lockDefinedLoads) {
        this.setPowerFactor(this.powerFactorL1);
      }
      else {
        this.distributionBoardFacade.updatePowerFactorL1(this.powerFactorL1);
      }
    }

    this.distributionBoardFacade.updateApplyEnable(isValidPowerFactor);
  }

  onUpdatepowerFactorL2(event: Event, diversity: Diversity, diversityOptions: DiversityOptions): void {
    let powerFactorL2 = (event.target as HTMLInputElement).valueAsNumber;

    // We manually set the powerFactorL2 HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiDiversity" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiDiversity(powerFactorL2,
      diversityOptions.diversityBreakdownByPhase!.singlePhaseB!.powerFactor!.decimalPlaces);

    let isValidPowerFactor = this.isValidDiversity(powerFactorL2, diversityOptions!.diversityBreakdownByPhase!.singlePhaseB!.powerFactor!);

    if (isValidPowerFactor) {
      if (diversity.lockDefinedLoads) {
        this.setPowerFactor(powerFactorL2);
      }
      else {
        this.distributionBoardFacade.updatePowerFactorL2(powerFactorL2);
      }
    }
    this.distributionBoardFacade.updateApplyEnable(isValidPowerFactor);
  }

  onUpdatepowerFactorL3(event: Event, diversity: Diversity, diversityOptions: DiversityOptions): void {
    let powerFactorL3 = (event.target as HTMLInputElement).valueAsNumber;

    // We manually set the powerFactorL3 HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiDiversity" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiDiversity(powerFactorL3, 
      diversityOptions.diversityBreakdownByPhase!.singlePhaseC!.powerFactor!.decimalPlaces);

    let isValidPowerFactor = this.isValidDiversity(powerFactorL3, diversityOptions!.diversityBreakdownByPhase!.singlePhaseC!.powerFactor!);

    if (isValidPowerFactor) {
      if (diversity.lockDefinedLoads) {
        this.setPowerFactor(powerFactorL3);
      }
      else {
        this.distributionBoardFacade.updatePowerFactorL3(powerFactorL3);
      }
    }
    this.distributionBoardFacade.updateApplyEnable(isValidPowerFactor);
  }


  onUpdateThirdHarmonicL1(event: Event, diversity: Diversity, diversityOptions: DiversityOptions): void {
    this.thirdHarmonicL1 = (event.target as HTMLInputElement).valueAsNumber;

    // We manually set the thirdHarmonicL1 HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiDiversity" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiDiversity(this.thirdHarmonicL1,
      diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.thirdHarmonic!.decimalPlaces);

    let isValidThirdHarmonic = this.isValidDiversity(this.thirdHarmonicL1!, diversityOptions!.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.thirdHarmonic!);

    if (isValidThirdHarmonic) {
      if (diversity.lockDefinedLoads) {
        this.setThirdHarmonic(this.thirdHarmonicL1);
      }
      else {
        this.distributionBoardFacade.updateThirdHarmonicL1(this.thirdHarmonicL1);
      }
    }

    this.distributionBoardFacade.updateApplyEnable(isValidThirdHarmonic);
  }

  onUpdateThirdHarmonicL2(event: Event, diversity: Diversity, diversityOptions: DiversityOptions): void {
    let thirdHarmonicL2 = (event.target as HTMLInputElement).valueAsNumber;

    // We manually set the thirdHarmonicL2 HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiDiversity" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiDiversity(thirdHarmonicL2,
      diversityOptions.diversityBreakdownByPhase!.singlePhaseB!.thirdHarmonic!.decimalPlaces);

    let isValidThirdHarmonic = this.isValidDiversity(thirdHarmonicL2, diversityOptions!.diversityBreakdownByPhase!.singlePhaseB!.thirdHarmonic!);

    if (isValidThirdHarmonic) {
      if (diversity.lockDefinedLoads) {
        this.setThirdHarmonic(thirdHarmonicL2);
      }
      else {
        this.distributionBoardFacade.updateThirdHarmonicL2(thirdHarmonicL2);
      }
    }
    this.distributionBoardFacade.updateApplyEnable(isValidThirdHarmonic);
  }

  onUpdateThirdHarmonicL3(event: Event, diversity: Diversity, diversityOptions: DiversityOptions): void {
    let thirdHarmonicL3 = (event.target as HTMLInputElement).valueAsNumber;

    // We manually set the thirdHarmonicL3 HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiDiversity" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiDiversity(thirdHarmonicL3, 
      diversityOptions.diversityBreakdownByPhase!.singlePhaseC!.thirdHarmonic!.decimalPlaces);

    let isValidThirdHarmonic = this.isValidDiversity(thirdHarmonicL3, diversityOptions!.diversityBreakdownByPhase!.singlePhaseC!.thirdHarmonic!);

    if (isValidThirdHarmonic) {
      if (diversity.lockDefinedLoads) {
        this.setThirdHarmonic(thirdHarmonicL3);
      }
      else {
        this.distributionBoardFacade.updateThirdHarmonicL3(thirdHarmonicL3);
      }
    }
    this.distributionBoardFacade.updateApplyEnable(isValidThirdHarmonic);
  }
}

