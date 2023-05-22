import { Component, OnInit, Input, Output, EventEmitter, ViewEncapsulation } from '@angular/core';
import { Store } from '@ngrx/store';
import { FaultLevels, FaultLevelOptions, NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyEntity, setFaultLevelFaultCurrent, setFaultLevelPowerFactor, setFaultLevelZe, setFaultLevelRe, setFaultLevelXe } from '@hcworkspace/electricaldomain/supply/data-access';
import { isNumberValid, numberValidationError } from "../../../../../../common/data-access/src/lib/common.functions";

@Component({
  selector: 'mep-supply-fault-levels',
  templateUrl: './supply-fault-levels.component.html',
  styleUrls: ['./supply-fault-levels.component.scss', '../supply/supply.component.scss'],
  // This is needed in order to use the "custom-tooltip" from '../supply/supply.component.scss'
  encapsulation: ViewEncapsulation.None
})
export class SupplyFaultLevelsComponent implements OnInit {
  constructor(private readonly store: Store<SupplyEntity>) {
    this.isValidPhaseFaultLevelFaultCurrent = true;
    this.isValidPhaseFaultLevelPowerFactor = true;
    this.isValidPhaseFaultLevelZe = true;
    this.isValidPhaseFaultLevelRe = true;
    this.isValidPhaseFaultLevelXe = true;

    this.isValidEarthFaultLevelFaultCurrent = true;
    this.isValidEarthFaultLevelPowerFactor = true;
    this.isValidEarthFaultLevelZe = true;
    this.isValidEarthFaultLevelRe = true;
    this.isValidEarthFaultLevelXe = true;
  }

  @Input() phaseFaultLevels: FaultLevels | null | undefined
  @Input() earthFaultLevels: FaultLevels | null | undefined

  @Input() phaseFaultLevelsOptions: FaultLevelOptions | undefined;
  @Input() earthFaultLevelsOptions: FaultLevelOptions | undefined;

  @Output() isValidPhaseFaultLevels = new EventEmitter();
  @Output() isValidEarthFaultLevels = new EventEmitter();

  isValidPhaseFaultLevelFaultCurrent: boolean;
  isValidPhaseFaultLevelPowerFactor: boolean;
  isValidPhaseFaultLevelZe: boolean;
  isValidPhaseFaultLevelRe: boolean;
  isValidPhaseFaultLevelXe: boolean;

  isValidEarthFaultLevelFaultCurrent: boolean;
  isValidEarthFaultLevelPowerFactor: boolean;
  isValidEarthFaultLevelZe: boolean;
  isValidEarthFaultLevelRe: boolean;
  isValidEarthFaultLevelXe: boolean;

  ngOnInit(): void {
    this.isValidPhaseFaultLevelFaultCurrent = isNumberValid(this.phaseFaultLevels!.faultCurrent, this.phaseFaultLevelsOptions!.faultCurrent);
    this.isValidPhaseFaultLevelPowerFactor = isNumberValid(this.phaseFaultLevels!.powerFactor, this.phaseFaultLevelsOptions!.powerFactor);
    this.isValidPhaseFaultLevelZe = isNumberValid(this.phaseFaultLevels!.ze, this.phaseFaultLevelsOptions!.ze);
    this.isValidPhaseFaultLevelRe = isNumberValid(this.phaseFaultLevels!.re, this.phaseFaultLevelsOptions!.re);
    this.isValidPhaseFaultLevelXe = isNumberValid(this.phaseFaultLevels!.xe, this.phaseFaultLevelsOptions!.xe);

    this.isValidEarthFaultLevelFaultCurrent = isNumberValid(this.earthFaultLevels!.faultCurrent, this.earthFaultLevelsOptions!.faultCurrent);
    this.isValidEarthFaultLevelPowerFactor = isNumberValid(this.earthFaultLevels!.powerFactor, this.earthFaultLevelsOptions!.powerFactor);
    this.isValidEarthFaultLevelZe = isNumberValid(this.earthFaultLevels!.ze, this.earthFaultLevelsOptions!.ze);
    this.isValidEarthFaultLevelRe = isNumberValid(this.earthFaultLevels!.re, this.earthFaultLevelsOptions!.re);
    this.isValidEarthFaultLevelXe = isNumberValid(this.earthFaultLevels!.xe, this.earthFaultLevelsOptions!.xe);
  }

  get faultLevelsTooltipText(): string {
    return "The value defined here is per supply. When using supply in parallel, the number defined here is multiplied by the number of parallel supplies to give the total Fault Current."
  }

  hideEntireFaultLevelsForm(): boolean {
    return this.hidePhaseFaultLevelsForm() && this.hideEarthFaultLevelsForm();
  }

  hidePhaseFaultLevelsForm(): boolean {
    return this.anyUnavailableOptionsInFaultLevelOptions(this.phaseFaultLevelsOptions!)
  }

  hideEarthFaultLevelsForm(): boolean {
    return this.anyUnavailableOptionsInFaultLevelOptions(this.phaseFaultLevelsOptions!)
  }

  anyUnavailableOptionsInFaultLevelOptions(faultLevelOptions: FaultLevelOptions): boolean {
    let property: keyof FaultLevelOptions;
    
    for (property in faultLevelOptions) {
      //console.log(`${property}: ${faultLevelOptions[property]} ${faultLevelOptions[property].available}`);
      if(!faultLevelOptions[property].available){
        return true;
      }
    }

    return false;
  }





  onUpdatePhaseFaultLevelFaultCurrent(): void {
    console.log("Entered the \"onUpdatePhaseFaultLevelFaultCurrent\" function");

    this.isValidPhaseFaultLevelFaultCurrent = isNumberValid(this.phaseFaultLevels!.faultCurrent, this.phaseFaultLevelsOptions!.faultCurrent);

    if(this.isValidPhaseFaultLevelFaultCurrent){
      console.log("Called the \"setFaultLevelFaultCurrent\" action");
      this.store.dispatch(setFaultLevelFaultCurrent({typeOfFaultLevel:"Phase", faultLevelFaultCurrent: this.phaseFaultLevels!.faultCurrent}));
    }

    this.updateIsValidPhaseFaultLevels();
  }

  onUpdatePhaseFaultLevelPowerFactor(): void {
    console.log("Entered the \"onUpdatePhaseFaultLevelPowerFactor\" function");

    this.isValidPhaseFaultLevelPowerFactor = isNumberValid(this.phaseFaultLevels!.powerFactor, this.phaseFaultLevelsOptions!.powerFactor);

    if(this.isValidPhaseFaultLevelPowerFactor){
      console.log("Called the \"setFaultLevelPowerFactor\" action");
      this.store.dispatch(setFaultLevelPowerFactor({typeOfFaultLevel:"Phase", faultLevelPowerFactor: this.phaseFaultLevels!.powerFactor}));
    }

    this.updateIsValidPhaseFaultLevels();
  }

  onUpdatePhaseFaultLevelZe(): void {
    console.log("Entered the \"onUpdatePhaseFaultLevelZe\" function");

    this.isValidPhaseFaultLevelZe = isNumberValid(this.phaseFaultLevels!.ze, this.phaseFaultLevelsOptions!.ze);

    if(this.isValidPhaseFaultLevelZe){
      console.log("Called the \"setFaultLevelZe\" action");
      this.store.dispatch(setFaultLevelZe({typeOfFaultLevel:"Phase", faultLevelZe: this.phaseFaultLevels!.ze}));
    }

    this.updateIsValidPhaseFaultLevels();
  }

  onUpdatePhaseFaultLevelRe(): void {
    console.log("Entered the \"onUpdatePhaseFaultLevelRe\" function");

    this.isValidPhaseFaultLevelRe = isNumberValid(this.phaseFaultLevels!.re, this.phaseFaultLevelsOptions!.re);

    if(this.isValidPhaseFaultLevelRe){
      console.log("Called the \"setFaultLevelRe\" action");
      this.store.dispatch(setFaultLevelRe({typeOfFaultLevel:"Phase", faultLevelRe: this.phaseFaultLevels!.re}));
    }

    this.updateIsValidPhaseFaultLevels();
  }

  onUpdatePhaseFaultLevelXe(): void {
    console.log("Entered the \"onUpdatePhaseFaultLevelXe\" function");

    this.isValidPhaseFaultLevelXe = isNumberValid(this.phaseFaultLevels!.xe, this.phaseFaultLevelsOptions!.xe);

    if(this.isValidPhaseFaultLevelXe){
      console.log("Called the \"setFaultLevelXe\" action");
      this.store.dispatch(setFaultLevelXe({typeOfFaultLevel:"Phase", faultLevelXe: this.phaseFaultLevels!.xe}));
    }

    this.updateIsValidPhaseFaultLevels();
  }




  onUpdateEarthFaultLevelFaultCurrent(): void {
    console.log("Entered the \"onUpdateEarthFaultLevelFaultCurrent\" function");

    this.isValidEarthFaultLevelFaultCurrent = isNumberValid(this.earthFaultLevels!.faultCurrent, this.earthFaultLevelsOptions!.faultCurrent);

    if(this.isValidEarthFaultLevelFaultCurrent){
      console.log("Called the \"setFaultLevelFaultCurrent\" action");
      this.store.dispatch(setFaultLevelFaultCurrent({typeOfFaultLevel:"Earth", faultLevelFaultCurrent: this.earthFaultLevels!.faultCurrent}));
    }

    this.updateIsValidEarthFaultLevels();
  }

  onUpdateEarthFaultLevelPowerFactor(): void {
    console.log("Entered the \"onUpdateEarthFaultLevelPowerFactor\" function");

    this.isValidEarthFaultLevelPowerFactor = isNumberValid(this.earthFaultLevels!.powerFactor, this.earthFaultLevelsOptions!.powerFactor);

    if(this.isValidEarthFaultLevelPowerFactor){
      console.log("Called the \"setFaultLevelPowerFactor\" action");
      this.store.dispatch(setFaultLevelPowerFactor({typeOfFaultLevel:"Earth", faultLevelPowerFactor: this.earthFaultLevels!.powerFactor}));
    }

    this.updateIsValidEarthFaultLevels();
  }

  onUpdateEarthFaultLevelZe(): void {
    console.log("Entered the \"onUpdateEarthFaultLevelZe\" function");

    this.isValidEarthFaultLevelZe = isNumberValid(this.earthFaultLevels!.ze, this.earthFaultLevelsOptions!.ze);

    if(this.isValidEarthFaultLevelZe){
      console.log("Called the \"setFaultLevelZe\" action");
      this.store.dispatch(setFaultLevelZe({typeOfFaultLevel:"Earth", faultLevelZe: this.earthFaultLevels!.ze}));
    }

    this.updateIsValidEarthFaultLevels();
  }

  onUpdateEarthFaultLevelRe(): void {
    console.log("Entered the \"onUpdateEarthFaultLevelRe\" function");

    this.isValidEarthFaultLevelRe = isNumberValid(this.earthFaultLevels!.re, this.earthFaultLevelsOptions!.re);

    if(this.isValidEarthFaultLevelRe){
      console.log("Called the \"setFaultLevelRe\" action");
      this.store.dispatch(setFaultLevelRe({typeOfFaultLevel:"Earth", faultLevelRe: this.earthFaultLevels!.re}));
    }

    this.updateIsValidEarthFaultLevels();
  }

  onUpdateEarthFaultLevelXe(): void {
    console.log("Entered the \"onUpdateEarthFaultLevelXe\" function");

    this.isValidEarthFaultLevelXe = isNumberValid(this.earthFaultLevels!.xe, this.earthFaultLevelsOptions!.xe);

    if(this.isValidEarthFaultLevelXe){
      console.log("Called the \"setFaultLevelXe\" action");
      this.store.dispatch(setFaultLevelXe({typeOfFaultLevel:"Earth", faultLevelXe: this.earthFaultLevels!.xe}));
    }

    this.updateIsValidEarthFaultLevels();
  }
  
  
  
  
  updateIsValidPhaseFaultLevels(): void {
    var IsValidPhaseFaultLevels = this.isValidPhaseFaultLevelFaultCurrent && this.isValidPhaseFaultLevelPowerFactor && this.isValidPhaseFaultLevelZe 
    && this.isValidPhaseFaultLevelRe && this.isValidPhaseFaultLevelXe;

    // Update the isValidPhaseFaultLevels output
    this.isValidPhaseFaultLevels.emit(IsValidPhaseFaultLevels);
  }

  updateIsValidEarthFaultLevels(): void {
    var IsValidEarthFaultLevels = this.isValidEarthFaultLevelFaultCurrent && this.isValidEarthFaultLevelPowerFactor && this.isValidEarthFaultLevelZe 
    && this.isValidEarthFaultLevelRe && this.isValidEarthFaultLevelXe;

    // Update the IsValidEarthFaultLevels output
    this.isValidEarthFaultLevels.emit(IsValidEarthFaultLevels);
  }

  numberValidationError(propertyName: string, includePropertyMeasurementUnit: boolean, propertyMeasurementUnit: string, numberOptions: NumberOptions): string {
    return numberValidationError(propertyName, includePropertyMeasurementUnit, propertyMeasurementUnit, numberOptions);
  }
}