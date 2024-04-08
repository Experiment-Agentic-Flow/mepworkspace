import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';
import { Diversity, DiversityMode, DiversityOptions } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.models';
import { MatChipsModule } from '@angular/material/chips';
import { decimalPlaceFormatter, isNumberValid, numberValidationErrorShort } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { Observable } from 'rxjs';
import { NumberOptions, Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Component({
  selector: 'mep-db-diversity',
  standalone: true,
  imports: [CommonModule, FormsModule, MatChipsModule],
  templateUrl: './distributionboard-diversity.component.html',
  styleUrls: ['./distributionboard-diversity.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DistributionboardDiversityComponent {
  diversity: Observable<Diversity | undefined>;
  diversityOptions: Observable<DiversityOptions | undefined>;
  Phase = Phase;
  manualdiversityL1: number | undefined;
  loadCurrentL1: number | undefined;
  powerFactorL1: number | undefined;
  thirdHarmonicL1: number | undefined;
  
  constructor(private distributionBoardFacade: DistributionBoardFacade) {
    this.diversity = distributionBoardFacade.diversity$;
    this.diversityOptions = distributionBoardFacade.diversityOptions$;
  }

  getDiversityError(propertyName: string, numberOptions: NumberOptions): string {
    return numberValidationErrorShort(propertyName, numberOptions);
  }

  onUpdateManualDiversityL1(event: Event, diversity: Diversity, diversityOptions: DiversityOptions): void {
    this.manualdiversityL1 = (event.target as HTMLInputElement).valueAsNumber;

    // We manually set the manualdiversityL1 HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiDiversity" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiDiversity(this.manualdiversityL1,
      diversityOptions.boardDiversities![Phase[1]].manualDiversity!.decimalPlaces);

    let isValidManualDiversity = this.checkIfValid(this.manualdiversityL1!, diversityOptions!.boardDiversities![Phase[1]].manualDiversity!);

    if (isValidManualDiversity) {
      if (diversity.lockManualDiversity) {
          this.setManualDiversity(this.manualdiversityL1);      
      }
      else {
        this.distributionBoardFacade.updateManualDiversityL1(this.manualdiversityL1);
      }
    }

    this.distributionBoardFacade.updateApplyEnable(isValidManualDiversity);
  }

  onUpdateManualDiversityL2(event: Event, diversity: Diversity, diversityOptions: DiversityOptions): void {
    let manualdiversityL2 = (event.target as HTMLInputElement).valueAsNumber;

    // We manually set the manualdiversityL2 HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiDiversity" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiDiversity(manualdiversityL2,
      diversityOptions.boardDiversities![Phase[2]].manualDiversity!.decimalPlaces);

    let isValidManualDiversity = this.checkIfValid(manualdiversityL2, diversityOptions!.boardDiversities![Phase[2]].manualDiversity!);

    if (isValidManualDiversity) {
      if(diversity.lockManualDiversity){
        this.setManualDiversity(manualdiversityL2);
      }
      else{
        this.distributionBoardFacade.updateManualDiversityL2(manualdiversityL2);
      }
    }
    this.distributionBoardFacade.updateApplyEnable(isValidManualDiversity);
  }

  onUpdateManualDiversityL3(event: Event, diversity: Diversity, diversityOptions: DiversityOptions): void {
    let manualdiversityL3 = (event.target as HTMLInputElement).valueAsNumber;

    // We manually set the manualdiversityL3 HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiDiversity" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiDiversity(manualdiversityL3, 
      diversityOptions.boardDiversities![Phase[3]].manualDiversity!.decimalPlaces);

    let isValidManualDiversity = this.checkIfValid(manualdiversityL3, diversityOptions!.boardDiversities![Phase[3]].manualDiversity!);

    if (isValidManualDiversity) {
      if(diversity.lockManualDiversity){
        this.setManualDiversity(manualdiversityL3);
      }
      else{
        this.distributionBoardFacade.updateManualDiversityL3(manualdiversityL3);
      }
    }
    this.distributionBoardFacade.updateApplyEnable(isValidManualDiversity);
  }

  updateDiversityMode(diversityMode: DiversityMode): void {
    this.distributionBoardFacade.updateDiversityMode(diversityMode);
  }

  checkIfValid(value: number, numberOptions: NumberOptions): boolean {
    return isNumberValid(value, numberOptions);
  }

  showL1L2L3(diversityMode: DiversityMode, phase: string, diversityOptions: DiversityOptions){
    if (diversityMode === DiversityMode.Manual && diversityOptions.boardDiversities![phase].manualDiversity!.available) {
      return true;
    }
    else if (diversityMode === DiversityMode.DefineLoad && (diversityOptions.boardDiversities![phase].loadCurrent!.available && 
                  diversityOptions.boardDiversities![phase].powerFactor!.available &&
                  diversityOptions.boardDiversities![phase].thirdHarmonic!.available)) {
      return true;
    }
    return false;
  }

  setManualDiversity(diversityValue: number): void {
    this.distributionBoardFacade.updateManualDiversityL1(diversityValue);
    this.distributionBoardFacade.updateManualDiversityL2(diversityValue);
    this.distributionBoardFacade.updateManualDiversityL3(diversityValue);
  }

  uiDiversity(value: number, decimalPlaces: number): number { 
      let uiDiversityValue = decimalPlaceFormatter(value, decimalPlaces!);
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
  }

  onlockManualDiversity(lockManualDiversity: boolean, diversity: Diversity, diversityOptions: DiversityOptions){
    this.distributionBoardFacade.updateLockManualDiversity(lockManualDiversity);

    let value = this.manualdiversityL1;
    if(value === undefined || value === null){
      value = diversity.boardDiversities![Phase[1]].manualDiversity;
    }

    if (lockManualDiversity && this.checkIfValid(value!, diversityOptions.boardDiversities![Phase[1]].manualDiversity!)) {
      this.setManualDiversity(diversity.boardDiversities![Phase[1]].manualDiversity!);
      this.distributionBoardFacade.updateApplyEnable(true);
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
      loadCurrentValue = diversity.boardDiversities![Phase[1]].loadCurrent;
    }

    if(this.checkIfValid(loadCurrentValue!, diversityOptions.boardDiversities![Phase[1]].loadCurrent!)){
      this.setLoadCurrent(loadCurrentValue!);
      return true;
    }

    return false;
  }

  updatePowerFactor(diversity: Diversity, diversityOptions: DiversityOptions): boolean{
    let powerFactorValue = this.powerFactorL1;
    
    if(powerFactorValue === undefined || powerFactorValue === null){
      powerFactorValue = diversity.boardDiversities![Phase[1]].powerFactor;
    }
    
    if(this.checkIfValid(powerFactorValue!, diversityOptions.boardDiversities![Phase[1]].powerFactor!)){
      this.setPowerFactor(powerFactorValue!);
      return true;
    }

    return false;
  }

  updateThirdHarmonic(diversity: Diversity, diversityOptions: DiversityOptions): boolean{
    let thirdHarmonicValue = this.thirdHarmonicL1;
    
    if(thirdHarmonicValue === undefined || thirdHarmonicValue === null){
      thirdHarmonicValue = diversity.boardDiversities![Phase[1]].thirdHarmonic;
    }
    
    if(this.checkIfValid(thirdHarmonicValue!, diversityOptions.boardDiversities![Phase[1]].thirdHarmonic!)){
      this.setThirdHarmonic(thirdHarmonicValue!);
      return true;
    }

    return false;
  }

  checkDiversityAvailableForAll(diversityMode: DiversityMode, diversityOptions: DiversityOptions): boolean {
    if(diversityMode === DiversityMode.Manual){
      return (
        diversityOptions.boardDiversities![Phase[1]].manualDiversity?.available! &&
        diversityOptions.boardDiversities![Phase[2]].manualDiversity?.available! &&
        diversityOptions.boardDiversities![Phase[3]].manualDiversity?.available!
      );
    }
    else if(diversityMode === DiversityMode.DefineLoad){
      return (
        diversityOptions.boardDiversities![Phase[1]].loadCurrent?.available! &&
        diversityOptions.boardDiversities![Phase[2]].loadCurrent?.available! &&
        diversityOptions.boardDiversities![Phase[3]].loadCurrent?.available!
      ) && (
        diversityOptions.boardDiversities![Phase[1]].powerFactor?.available! &&
        diversityOptions.boardDiversities![Phase[2]].powerFactor?.available! &&
        diversityOptions.boardDiversities![Phase[3]].powerFactor?.available!
      ) && (
        diversityOptions.boardDiversities![Phase[1]].thirdHarmonic?.available! &&
        diversityOptions.boardDiversities![Phase[2]].thirdHarmonic?.available! &&
        diversityOptions.boardDiversities![Phase[3]].thirdHarmonic?.available!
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
      diversityOptions.boardDiversities![Phase[1]].loadCurrent!.decimalPlaces);

    let isValidloadCurrent = this.checkIfValid(this.loadCurrentL1!, diversityOptions!.boardDiversities![Phase[1]].loadCurrent!);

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
      diversityOptions.boardDiversities![Phase[2]].loadCurrent!.decimalPlaces);

    let isValidloadCurrent = this.checkIfValid(loadCurrentL2, diversityOptions!.boardDiversities![Phase[2]].loadCurrent!);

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
      diversityOptions.boardDiversities![Phase[3]].loadCurrent!.decimalPlaces);

    let isValidloadCurrent = this.checkIfValid(loadCurrentL3, diversityOptions!.boardDiversities![Phase[3]].loadCurrent!);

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
      diversityOptions.boardDiversities![Phase[1]].powerFactor!.decimalPlaces);

    let isValidPowerFactor = this.checkIfValid(this.powerFactorL1!, diversityOptions!.boardDiversities![Phase[1]].powerFactor!);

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
      diversityOptions.boardDiversities![Phase[2]].powerFactor!.decimalPlaces);

    let isValidPowerFactor = this.checkIfValid(powerFactorL2, diversityOptions!.boardDiversities![Phase[2]].powerFactor!);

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
      diversityOptions.boardDiversities![Phase[3]].powerFactor!.decimalPlaces);

    let isValidPowerFactor = this.checkIfValid(powerFactorL3, diversityOptions!.boardDiversities![Phase[3]].powerFactor!);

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
      diversityOptions.boardDiversities![Phase[1]].thirdHarmonic!.decimalPlaces);

    let isValidThirdHarmonic = this.checkIfValid(this.thirdHarmonicL1!, diversityOptions!.boardDiversities![Phase[1]].thirdHarmonic!);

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
      diversityOptions.boardDiversities![Phase[2]].thirdHarmonic!.decimalPlaces);

    let isValidThirdHarmonic = this.checkIfValid(thirdHarmonicL2, diversityOptions!.boardDiversities![Phase[2]].thirdHarmonic!);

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
      diversityOptions.boardDiversities![Phase[3]].thirdHarmonic!.decimalPlaces);

    let isValidThirdHarmonic = this.checkIfValid(thirdHarmonicL3, diversityOptions!.boardDiversities![Phase[3]].thirdHarmonic!);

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

