import { Component, OnInit, Input, Output, EventEmitter, ViewEncapsulation } from '@angular/core';
import { Store } from '@ngrx/store';
import { FaultLevels, FaultLevelOptions, NumberOptions, SystemEarthing, SelectionOptions, TtEarthingSettings } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyEntity, setFaultLevelFaultCurrent, setFaultLevelPowerFactor, setFaultLevelZe, setFaultLevelRe, setFaultLevelXe, SupplyFacade, setSystemEarthing, setProtectiveEquipotentialBonding } from '@hcworkspace/electricaldomain/supply/data-access';
import { isNumberValid, numberValidationError, decimalPlaceFormatter } from "../../../../../../common/data-access/src/lib/common.functions";

@Component({
  selector: 'mep-supply-fault-levels-sd',
  templateUrl: './supply-modus-fault-levels.html',
  styleUrls: ['./supply-fault-levels.component.scss', '../../../../../../common/styles/common.modus.scss'],
  // This is needed in order to use the "custom-tooltip" from '../supply/supply.component.scss'
  encapsulation: ViewEncapsulation.None
})
export class SupplyFaultLevelsComponentSd implements OnInit {
  constructor(private supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>) {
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

    this.supplyFacade.fetchedSupply$.pipe().subscribe(supply => {this.phaseFaultLevels = supply?.phaseFaultLevels,
                                                                 this.earthFaultLevels = supply?.earthFaultLevels,
                                                                 this.systemEarthing = supply?.systemEarthing
                                                                 });

    this.supplyFacade.fetchedPhaseFaultLevelsOptions$.pipe().subscribe(phaseFaultLvlOpts => {this.phaseFaultLevelsOptions = phaseFaultLvlOpts});
    this.supplyFacade.fetchedEarthFaultLevelsOptions$.pipe().subscribe(earthFaultLvlOpts => {this.earthFaultLevelsOptions = earthFaultLvlOpts});
    this.supplyFacade.fetchedSystemEarthingOptions$.pipe().subscribe(sysEarthOpts => {this.systemEarthingOptions = sysEarthOpts});

    this.chipTn.selected = this.systemEarthing === SystemEarthing.Tn;
    this.chipTt.selected = this.systemEarthing === SystemEarthing.Tt;

  }

  chipTn = {selected: true, name: 'TN'};
  chipTt = {selected: true, name: 'TT'}

  sizes = [{ selected: true, name: 'Foo', selectable: true }, { selected: true, name: 'Bar', selectable: true }];

  // @Input() phaseFaultLevels: FaultLevels | null | undefined
  phaseFaultLevels: FaultLevels | null | undefined
  //@Input() earthFaultLevels: FaultLevels | null | undefined
  earthFaultLevels: FaultLevels | null | undefined
  //@Input() phaseFaultLevelsOptions: FaultLevelOptions | undefined;
  phaseFaultLevelsOptions: FaultLevelOptions | undefined;
  //@Input() earthFaultLevelsOptions: FaultLevelOptions | undefined;
  earthFaultLevelsOptions: FaultLevelOptions | undefined;

systemEarthing: SystemEarthing | undefined

  systemEarthingOptions: SelectionOptions<SystemEarthing> | undefined;
  ttEarthingSettings: TtEarthingSettings | undefined;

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

    this.supplyFacade.fetchedSupply$.pipe().subscribe(supply => {this.phaseFaultLevels = supply?.phaseFaultLevels,
      this.earthFaultLevels = supply?.earthFaultLevels,
      this.systemEarthing = supply?.systemEarthing,
      this.ttEarthingSettings = supply?.ttEarthingSettings
      });

this.supplyFacade.fetchedPhaseFaultLevelsOptions$.pipe().subscribe(phaseFaultLvlOpts => {this.phaseFaultLevelsOptions = phaseFaultLvlOpts});
this.supplyFacade.fetchedEarthFaultLevelsOptions$.pipe().subscribe(earthFaultLvlOpts => {this.earthFaultLevelsOptions = earthFaultLvlOpts});
this.supplyFacade.fetchedSystemEarthingOptions$.pipe().subscribe(sysEarthOpts => {this.systemEarthingOptions = sysEarthOpts});

this.chipTn.selected = this.systemEarthing === SystemEarthing.Tn;
this.chipTt.selected = this.systemEarthing === SystemEarthing.Tt;


    this.isValidPhaseFaultLevelFaultCurrent = isNumberValid(this.phaseFaultLevelFaultCurrent, this.phaseFaultLevelsOptions!.faultCurrent);
    this.isValidPhaseFaultLevelPowerFactor = isNumberValid(this.phaseFaultLevelPowerFactor, this.phaseFaultLevelsOptions!.powerFactor);
    this.isValidPhaseFaultLevelZe = isNumberValid(this.phaseFaultLevelZe, this.phaseFaultLevelsOptions!.ze);
    this.isValidPhaseFaultLevelRe = isNumberValid(this.phaseFaultLevelRe, this.phaseFaultLevelsOptions!.re);
    this.isValidPhaseFaultLevelXe = isNumberValid(this.phaseFaultLevelXe, this.phaseFaultLevelsOptions!.xe);

    this.updateIsValidPhaseFaultLevels();

    this.isValidEarthFaultLevelFaultCurrent = isNumberValid(this.earthFaultLevelFaultCurrent, this.earthFaultLevelsOptions!.faultCurrent);
    this.isValidEarthFaultLevelPowerFactor = isNumberValid(this.earthFaultLevelPowerFactor, this.earthFaultLevelsOptions!.powerFactor);
    this.isValidEarthFaultLevelZe = isNumberValid(this.earthFaultLevelZe, this.earthFaultLevelsOptions!.ze);
    this.isValidEarthFaultLevelRe = isNumberValid(this.earthFaultLevelRe, this.earthFaultLevelsOptions!.re);
    this.isValidEarthFaultLevelXe = isNumberValid(this.earthFaultLevelXe, this.earthFaultLevelsOptions!.xe);

    this.updateIsValidEarthFaultLevels();
  }

  get faultLevelsTooltipText(): string {
    return "The value defined here is per supply. When using supply in parallel, the number defined here is multiplied by the number of parallel supplies to give the total Fault Current."
  }




  //
  // region: hiding elements
  //

  hideEntireFaultLevelsForm(): boolean {
    return this.hidePhaseFaultLevelsForm() && this.hideEarthFaultLevelsForm();
  }

  hidePhaseFaultLevelsForm(): boolean {
    return this.anyUnavailableOptionsInFaultLevelOptions(this.phaseFaultLevelsOptions!)
  }

  hideEarthFaultLevelsForm(): boolean {
    return this.anyUnavailableOptionsInFaultLevelOptions(this.earthFaultLevelsOptions!)
  }

  anyUnavailableOptionsInFaultLevelOptions(faultLevelOptions: FaultLevelOptions): boolean {
    let property: keyof FaultLevelOptions;
    
    for (property in faultLevelOptions) {
      //console.log(`${property}: ${faultLevelOptions[property].available}`);
      if(!faultLevelOptions[property].available){
        return true;
      }
    }

    return false;
  }




  //
  // region: get and set for Phase Fault Level properties
  //

  get phaseFaultLevelFaultCurrent(): number {
    //console.log("get for phaseFaultLevelFaultCurrent -> this.phaseFaultLevels!.faultCurrent: " + this.phaseFaultLevels!.faultCurrent);
      
    var uiPhaseFaultLevelFaultCurrent = decimalPlaceFormatter(this.phaseFaultLevels!.faultCurrent, this.phaseFaultLevelsOptions!.faultCurrent.decimalPlaces);
    //console.log("get for phaseFaultLevelFaultCurrent -> uiPhaseFaultLevelFaultCurrent: " + uiPhaseFaultLevelFaultCurrent);

    return uiPhaseFaultLevelFaultCurrent;
  }
  set phaseFaultLevelFaultCurrent(value: number) {
    this.phaseFaultLevels!.faultCurrent = value;
    //console.log("set for phaseFaultLevelFaultCurrent -> this.phaseFaultLevels!.faultCurrent: " + this.phaseFaultLevels!.faultCurrent);
  }

  get phaseFaultLevelPowerFactor(): number {
    //console.log("get for phaseFaultLevelPowerFactor -> this.phaseFaultLevels!.powerFactor: " + this.phaseFaultLevels!.powerFactor);
      
    var uiPhaseFaultLevelPowerFactor = decimalPlaceFormatter(this.phaseFaultLevels!.powerFactor, this.phaseFaultLevelsOptions!.powerFactor.decimalPlaces);
    //console.log("get for phaseFaultLevelPowerFactor -> uiPhaseFaultLevelPowerFactor: " + uiPhaseFaultLevelPowerFactor);

    return uiPhaseFaultLevelPowerFactor;
  }
  set phaseFaultLevelPowerFactor(value: number) {
    this.phaseFaultLevels!.powerFactor = value;
    //console.log("set for phaseFaultLevelPowerFactor -> this.phaseFaultLevels!.powerFactor: " + this.phaseFaultLevels!.powerFactor);
  }

  get phaseFaultLevelZe(): number {
    //console.log("get for phaseFaultLevelZe -> this.phaseFaultLevels!.ze: " + this.phaseFaultLevels!.ze);
      
    var uiPhaseFaultLevelZe = decimalPlaceFormatter(this.phaseFaultLevels!.ze, this.phaseFaultLevelsOptions!.ze.decimalPlaces);
    //console.log("get for phaseFaultLevelZe -> uiPhaseFaultLevelZe: " + uiPhaseFaultLevelZe);

    return uiPhaseFaultLevelZe;
  }
  set phaseFaultLevelZe(value: number) {
    this.phaseFaultLevels!.ze = value;
    //console.log("set for phaseFaultLevelZe -> this.phaseFaultLevels!.ze: " + this.phaseFaultLevels!.ze);
  }

  get phaseFaultLevelRe(): number {
    //console.log("get for phaseFaultLevelRe -> this.phaseFaultLevels!.re: " + this.phaseFaultLevels!.re);
      
    var uiPhaseFaultLevelRe = decimalPlaceFormatter(this.phaseFaultLevels!.re, this.phaseFaultLevelsOptions!.re.decimalPlaces);
    //console.log("get for phaseFaultLevelRe -> uiPhaseFaultLevelRe: " + uiPhaseFaultLevelRe);

    return uiPhaseFaultLevelRe;
  }
  set phaseFaultLevelRe(value: number) {
    this.phaseFaultLevels!.re = value;
    //console.log("set for phaseFaultLevelRe -> this.phaseFaultLevels!.re: " + this.phaseFaultLevels!.re);
  }

  get phaseFaultLevelXe(): number {
    //console.log("get for phaseFaultLevelXe -> this.phaseFaultLevels!.xe: " + this.phaseFaultLevels!.xe);
      
    var uiPhaseFaultLevelXe = decimalPlaceFormatter(this.phaseFaultLevels!.xe, this.phaseFaultLevelsOptions!.xe.decimalPlaces);
    //console.log("get for phaseFaultLevelXe -> uiPhaseFaultLevelXe: " + uiPhaseFaultLevelXe);

    return uiPhaseFaultLevelXe;
  }
  set phaseFaultLevelXe(value: number) {
    this.phaseFaultLevels!.xe = value;
    //console.log("set for phaseFaultLevelXe -> this.phaseFaultLevels!.xe: " + this.phaseFaultLevels!.xe);
  }




  //
  // region: get and set for Earth Fault Level properties
  //
  
  get earthFaultLevelFaultCurrent(): number {
    //console.log("get for earthFaultLevelFaultCurrent -> this.earthFaultLevels!.faultCurrent: " + this.earthFaultLevels!.faultCurrent);
      
    var uiEarthFaultLevelFaultCurrent = decimalPlaceFormatter(this.earthFaultLevels!.faultCurrent, this.earthFaultLevelsOptions!.faultCurrent.decimalPlaces);
    //console.log("get for earthFaultLevelFaultCurrent -> uiEarthFaultLevelFaultCurrent: " + uiEarthFaultLevelFaultCurrent);

    return uiEarthFaultLevelFaultCurrent;
  }
  set earthFaultLevelFaultCurrent(value: number) {
    this.earthFaultLevels!.faultCurrent = value;
    //console.log("set for earthFaultLevelFaultCurrent -> this.earthFaultLevels!.faultCurrent: " + this.earthFaultLevels!.faultCurrent);
  }

  get earthFaultLevelPowerFactor(): number {
    //console.log("get for earthFaultLevelPowerFactor -> this.earthFaultLevels!.powerFactor: " + this.earthFaultLevels!.powerFactor);
      
    var uiEarthFaultLevelPowerFactor = decimalPlaceFormatter(this.earthFaultLevels!.powerFactor, this.earthFaultLevelsOptions!.powerFactor.decimalPlaces);
    //console.log("get for earthFaultLevelPowerFactor -> uiEarthFaultLevelPowerFactor: " + uiEarthFaultLevelPowerFactor);

    return uiEarthFaultLevelPowerFactor;
  }
  set earthFaultLevelPowerFactor(value: number) {
    this.earthFaultLevels!.powerFactor = value;
    //console.log("set for earthFaultLevelPowerFactor -> this.earthFaultLevels!.powerFactor: " + this.earthFaultLevels!.powerFactor);
  }

  get earthFaultLevelZe(): number {
    //console.log("get for earthFaultLevelZe -> this.earthFaultLevels!.ze: " + this.earthFaultLevels!.ze);
      
    var uiEarthFaultLevelZe = decimalPlaceFormatter(this.earthFaultLevels!.ze, this.earthFaultLevelsOptions!.ze.decimalPlaces);
    //console.log("get for earthFaultLevelZe -> uiEarthFaultLevelZe: " + uiEarthFaultLevelZe);

    return uiEarthFaultLevelZe;
  }
  set earthFaultLevelZe(value: number) {
    this.earthFaultLevels!.ze = value;
    //console.log("set for earthFaultLevelZe -> this.earthFaultLevels!.ze: " + this.earthFaultLevels!.ze);
  }

  get earthFaultLevelRe(): number {
    //console.log("get for earthFaultLevelRe -> this.earthFaultLevels!.re: " + this.earthFaultLevels!.re);
      
    var uiEarthFaultLevelRe = decimalPlaceFormatter(this.earthFaultLevels!.re, this.earthFaultLevelsOptions!.re.decimalPlaces);
    //console.log("get for earthFaultLevelRe -> uiEarthFaultLevelRe: " + uiEarthFaultLevelRe);

    return uiEarthFaultLevelRe;
  }
  set earthFaultLevelRe(value: number) {
    this.earthFaultLevels!.re = value;
    //console.log("set for earthFaultLevelRe -> this.earthFaultLevels!.re: " + this.earthFaultLevels!.re);
  }

  get earthFaultLevelXe(): number {
    //console.log("get for earthFaultLevelXe -> this.earthFaultLevels!.xe: " + this.earthFaultLevels!.xe);
      
    var uiEarthFaultLevelXe = decimalPlaceFormatter(this.earthFaultLevels!.xe, this.earthFaultLevelsOptions!.xe.decimalPlaces);
    //console.log("get for earthFaultLevelXe -> uiEarthFaultLevelXe: " + uiEarthFaultLevelXe);

    return uiEarthFaultLevelXe;
  }
  set earthFaultLevelXe(value: number) {
    this.earthFaultLevels!.xe = value;
    //console.log("set for earthFaultLevelXe -> this.earthFaultLevels!.xe: " + this.earthFaultLevels!.xe);
  }
  


  
  //
  // region: onUpdate Phase Fault Level properties
  //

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




  //
  // region: onUpdate Earth Fault Level properties
  //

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
  
  onClickTN(): void {
    console.log("TN chip clicked");
    this.systemEarthing = SystemEarthing.Tn;
    this.chipTn.selected = true;
    this.chipTt.selected = false;
    this.store.dispatch(setSystemEarthing({systemEarthing: this.systemEarthing!}));
  }

  onClickTT(): void {
    console.log("TT chip clicked");
    this.chipTn.selected = false;
    this.chipTt.selected = true;
    this.systemEarthing = SystemEarthing.Tt;
    this.store.dispatch(setSystemEarthing({systemEarthing: this.systemEarthing!}));
  }
  
  
  //
  // region: Validation
  //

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

  enableProtectiveEquipotentialBonding(systemEarthing: SystemEarthing){
    // System Earthing correspondence: Unspecified -> 0, Tn -> 1, Tt -> 2
    // The Protective Equipotential Bonding is enabled only when using the TT system earthing
    return SystemEarthing[systemEarthing] === "Tt";
  }

  onUpdateProtectiveEquipotentialBonding(): void {
    console.log("Entered the onUpdateProtectiveEquipotentialBonding");

    console.log("this.ttEarthingSettings!.protectiveEquipotentialBonding: " + this.ttEarthingSettings!.protectiveEquipotentialBonding);

    console.log("Called the \"setProtectiveEquipotentialBonding\" action");
    this.store.dispatch(setProtectiveEquipotentialBonding({protectiveEquipotentialBonding: this.ttEarthingSettings!.protectiveEquipotentialBonding}));
  }
}