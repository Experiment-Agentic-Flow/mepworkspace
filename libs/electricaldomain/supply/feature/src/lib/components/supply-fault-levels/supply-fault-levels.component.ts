import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgModel } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { SupplyEntity, SupplyFacade, setFaultLevelFaultCurrent, setFaultLevelPowerFactor, setFaultLevelRe, setFaultLevelXe, setFaultLevelZe, setProtectiveEquipotentialBonding, setSystemEarthing } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { FaultLevelOptions, FaultLevels, SelectionOptions, SystemEarthing, TtEarthingSettings } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { decimalPlaceFormatter, isNumberValid } from "../../../../../../common/data-access/src/lib/common.functions";

@Component({
  selector: 'mep-supply-fault-levels',
  templateUrl: './supply-fault-levels.component.html',
  styleUrls: ['./supply-fault-levels.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, MatChipsModule, TranslocoDirective],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class SupplyFaultLevelsComponent {
  static validationGroup = 'FaultLevels';
  static phaseFaultLevelValidationNamePrefix = 'phaseFaultLevel';
  static earthFaultLevelValidationNamePrefix = 'earthFaultLevel';

  readonly phaseFaultLevelFaultCurrentInputName: string = SupplyFaultLevelsComponent.phaseFaultLevelValidationNamePrefix + 'FaultCurrent';
  readonly phaseFaultLevelPowerFactorInputName: string = SupplyFaultLevelsComponent.phaseFaultLevelValidationNamePrefix + 'PowerFactor';
  readonly phaseFaultLevelZeInputName: string = SupplyFaultLevelsComponent.phaseFaultLevelValidationNamePrefix + 'Ze';
  readonly phaseFaultLevelReInputName: string = SupplyFaultLevelsComponent.phaseFaultLevelValidationNamePrefix + 'Re';
  readonly phaseFaultLevelXeInputName: string = SupplyFaultLevelsComponent.phaseFaultLevelValidationNamePrefix + 'Xe';

  readonly earthFaultLevelFaultCurrentInputName: string = SupplyFaultLevelsComponent.earthFaultLevelValidationNamePrefix + 'FaultCurrent';
  readonly earthFaultLevelPowerFactorInputName: string = SupplyFaultLevelsComponent.earthFaultLevelValidationNamePrefix + 'PowerFactor';
  readonly earthFaultLevelZeInputName: string = SupplyFaultLevelsComponent.earthFaultLevelValidationNamePrefix + 'Ze';
  readonly earthFaultLevelReInputName: string = SupplyFaultLevelsComponent.earthFaultLevelValidationNamePrefix + 'Re';
  readonly earthFaultLevelXeInputName: string = SupplyFaultLevelsComponent.earthFaultLevelValidationNamePrefix + 'Xe';

  phaseFaultLevels: FaultLevels | null = null;
  earthFaultLevels: FaultLevels | null = null;
  phaseFaultLevelsOptions: FaultLevelOptions | undefined;
  earthFaultLevelsOptions: FaultLevelOptions | undefined;

  SystemEarthing = SystemEarthing;
  systemEarthing: SystemEarthing | undefined
  systemEarthingOptions: SelectionOptions<SystemEarthing> | undefined;
  ttEarthingSettings: TtEarthingSettings | undefined;

  faultLevelsTooltipText: string;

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

  constructor(private supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>, private translocoService: TranslocoService) {
    this.faultLevelsTooltipText = this.translocoService.translate("supply.faultLevels.faultLevelsTooltipText")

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

    supplyFacade.clearFaultConditionsValidationErrors(SupplyFaultLevelsComponent.validationGroup);

    supplyFacade.fetchedSupply$.pipe(takeUntilDestroyed()).subscribe(supply => {
      this.systemEarthing = supply?.systemEarthing;
      this.ttEarthingSettings = supply?.ttEarthingSettings;
    });

    supplyFacade.phaseFaultLevels$.pipe(takeUntilDestroyed()).subscribe(phaseFaultLevels => {
      this.phaseFaultLevels = phaseFaultLevels ? {...phaseFaultLevels} : null;
      this.validatePhaseFaultLevels();
    });

    supplyFacade.earthFaultLevels$.pipe(takeUntilDestroyed()).subscribe(earthFaultLevels => {
      this.earthFaultLevels = earthFaultLevels ? {...earthFaultLevels} : null;
      this.validateEarthFaultLevels();
    });

    supplyFacade.phaseFaultLevelsOptions$.pipe(takeUntilDestroyed()).subscribe(phaseFaultLvlOpts => {
      this.phaseFaultLevelsOptions = phaseFaultLvlOpts;
      this.validatePhaseFaultLevels();
    });

    supplyFacade.earthFaultLevelsOptions$.pipe(takeUntilDestroyed()).subscribe(earthFaultLvlOpts => {
      this.earthFaultLevelsOptions = earthFaultLvlOpts;
      this.validateEarthFaultLevels();
    });

    supplyFacade.fetchedSystemEarthingOptions$.pipe(takeUntilDestroyed()).subscribe(sysEarthOpts => {
      this.systemEarthingOptions = sysEarthOpts;
    });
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

  onPhaseFaultLevelFaultCurrentEditing(model: NgModel): void {

    if (!this.phaseFaultLevelsOptions?.faultCurrent) { return; }

    this.isValidPhaseFaultLevelFaultCurrent = isNumberValid(model.value, this.phaseFaultLevelsOptions.faultCurrent);
 
    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidPhaseFaultLevelFaultCurrent,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidPhaseFaultLevels();
  }
  onPhaseFaultLevelFaultCurrentEditComplete(faultCurrent: number | null): void {

    console.log("Entered the \"onPhaseFaultLevelFaultCurrentEditComplete\" function");

    if (!this.isValidPhaseFaultLevelFaultCurrent) { return; }

    console.log("Called the \"setFaultLevelFaultCurrent\" action");

    this.store.dispatch(setFaultLevelFaultCurrent({typeOfFaultLevel:"Phase", faultLevelFaultCurrent: faultCurrent!}));
  }

  onPhaseFaultLevelPowerFactorEditing(model: NgModel): void {

    if (!this.phaseFaultLevelsOptions?.powerFactor) { return; }

    this.isValidPhaseFaultLevelPowerFactor = isNumberValid(model.value, this.phaseFaultLevelsOptions.powerFactor);
 
    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidPhaseFaultLevelPowerFactor,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidPhaseFaultLevels();
  }
  onPhaseFaultLevelPowerFactorEditComplete(powerFactor: number | null): void {

    console.log("Entered the \"onPhaseFaultLevelPowerFactorEditComplete\" function");

    if (!this.isValidPhaseFaultLevelPowerFactor) { return; }

    console.log("Called the \"setFaultLevelPowerFactor\" action");

    this.store.dispatch(setFaultLevelPowerFactor({typeOfFaultLevel:"Phase", faultLevelPowerFactor: powerFactor!}));
  }

  onPhaseFaultLevelZeEditing(model: NgModel): void {

    if (!this.phaseFaultLevelsOptions?.ze) { return; }

    this.isValidPhaseFaultLevelZe = isNumberValid(model.value, this.phaseFaultLevelsOptions.ze);

    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidPhaseFaultLevelZe,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidPhaseFaultLevels();
  }
  onPhaseFaultLevelZeEditComplete(ze: number | null): void {

    console.log("Entered the \"onPhaseFaultLevelZeEditComplete\" function");

    if(!this.isValidPhaseFaultLevelZe){ return; }

    console.log("Called the \"setFaultLevelZe\" action");
    
    this.store.dispatch(setFaultLevelZe({typeOfFaultLevel:"Phase", faultLevelZe: ze!}));
  }

  onPhaseFaultLevelReEditing(model: NgModel): void {

    if (!this.phaseFaultLevelsOptions?.re) { return; }

    this.isValidPhaseFaultLevelRe = isNumberValid(model.value, this.phaseFaultLevelsOptions.re);

    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidPhaseFaultLevelRe,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidPhaseFaultLevels();
  }
  onPhaseFaultLevelReEditComplete(re: number | null): void {
    
    console.log("Entered the \"onPhaseFaultLevelReEditComplete\" function");

    if(!this.isValidPhaseFaultLevelRe){ return; }

    console.log("Called the \"setFaultLevelRe\" action");

    this.store.dispatch(setFaultLevelRe({typeOfFaultLevel:"Phase", faultLevelRe: re!}));
  }

  onPhaseFaultLevelXeEditing(model: NgModel): void {

    if (!this.phaseFaultLevelsOptions?.xe) { return; }

    this.isValidPhaseFaultLevelXe = isNumberValid(model.value, this.phaseFaultLevelsOptions.xe);

    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidPhaseFaultLevelXe,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidPhaseFaultLevels();
  }
  onPhaseFaultLevelXeEditComplete(xe: number | null): void {

    console.log("Entered the \"onPhaseFaultLevelXeEditComplete\" function");

    if (!this.isValidPhaseFaultLevelXe) { return; }

    console.log("Called the \"setFaultLevelXe\" action");

    this.store.dispatch(setFaultLevelXe({typeOfFaultLevel:"Phase", faultLevelXe: xe!}));
  }

  //
  // region: onUpdate Earth Fault Level properties
  //

  onEarthFaultLevelFaultCurrentEditing(model: NgModel): void {

    if (!this.earthFaultLevelsOptions?.faultCurrent) { return; }

    this.isValidEarthFaultLevelFaultCurrent = isNumberValid(model.value, this.earthFaultLevelsOptions.faultCurrent);
 
    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidEarthFaultLevelFaultCurrent,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidEarthFaultLevels();
  }
  onEarthFaultLevelFaultCurrentEditComplete(faultCurrent: number | null): void {

    console.log("Entered the \"onEarthFaultLevelFaultCurrentEditComplete\" function");

    if (!this.isValidEarthFaultLevelFaultCurrent) { return; }

    console.log("Called the \"setFaultLevelFaultCurrent\" action");

    this.store.dispatch(setFaultLevelFaultCurrent({typeOfFaultLevel:"Earth", faultLevelFaultCurrent: faultCurrent!}));
  }

  onEarthFaultLevelPowerFactorEditing(model: NgModel): void {

    if (!this.earthFaultLevelsOptions?.powerFactor) { return; }

    this.isValidEarthFaultLevelPowerFactor = isNumberValid(model.value, this.earthFaultLevelsOptions.powerFactor);
 
    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidEarthFaultLevelPowerFactor,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidEarthFaultLevels();
  }
  onEarthFaultLevelPowerFactorEditComplete(powerFactor: number | null): void {
    
    console.log("Entered the \"onEarthFaultLevelPowerFactorEditComplete\" function");

    if (!this.isValidEarthFaultLevelPowerFactor) { return; }

    console.log("Called the \"setFaultLevelPowerFactor\" action");

    this.store.dispatch(setFaultLevelPowerFactor({typeOfFaultLevel:"Earth", faultLevelPowerFactor: powerFactor!}));
  }

  onEarthFaultLevelZeEditing(model: NgModel): void {

    if (!this.earthFaultLevelsOptions?.ze) { return; }

    this.isValidEarthFaultLevelZe = isNumberValid(model.value, this.earthFaultLevelsOptions.ze);
 
    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidEarthFaultLevelZe,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidEarthFaultLevels();
  }
  onEarthFaultLevelZeEditComplete(ze: number | null): void {

    console.log("Entered the \"onEarthFaultLevelZeEditComplete\" function");

    if (!this.isValidEarthFaultLevelZe) { return; }

    console.log("Called the \"setFaultLevelZe\" action");

    this.store.dispatch(setFaultLevelZe({typeOfFaultLevel:"Earth", faultLevelZe: ze!}));
  }

  onEarthFaultLevelReEditing(model: NgModel): void {

    if (!this.earthFaultLevelsOptions?.re) { return; }

    this.isValidEarthFaultLevelRe = isNumberValid(model.value, this.earthFaultLevelsOptions.re);
 
    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidEarthFaultLevelRe,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidEarthFaultLevels();
  }
  onEarthFaultLevelReEditComplete(re: number | null): void {

    console.log("Entered the \"onEarthFaultLevelReEditComplete\" function");

    if(!this.isValidEarthFaultLevelRe) { return; }

    console.log("Called the \"setFaultLevelRe\" action");

    this.store.dispatch(setFaultLevelRe({typeOfFaultLevel:"Earth", faultLevelRe: re!}));
  }

  onEarthFaultLevelXeEditing(model: NgModel): void {

    if (!this.earthFaultLevelsOptions?.xe) { return; }

    this.isValidEarthFaultLevelXe = isNumberValid(model.value, this.earthFaultLevelsOptions.xe);
 
    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidEarthFaultLevelXe,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidEarthFaultLevels();
  }
  onEarthFaultLevelXeEditComplete(xe: number | null): void {

    console.log("Entered the \"onEarthFaultLevelXeEditComplete\" function");

    if (!this.isValidEarthFaultLevelXe) { return; }

    console.log("Called the \"setFaultLevelXe\" action");

    this.store.dispatch(setFaultLevelXe({typeOfFaultLevel:"Earth", faultLevelXe: xe!}));
  }
  
  showSystemNetworkType(): boolean {
    return this.systemEarthingOptions !== undefined && this.systemEarthingOptions !== null &&
      this.systemEarthingOptions.available;
  }

  onClickTN(): void {
    console.log("TN chip clicked");
    this.systemEarthing = SystemEarthing.Tn;
    this.store.dispatch(setSystemEarthing({systemEarthing: this.systemEarthing!}));
  }

  onClickTT(): void {
    console.log("TT chip clicked");
    this.systemEarthing = SystemEarthing.Tt;
    this.store.dispatch(setSystemEarthing({systemEarthing: this.systemEarthing!}));
  }
  
  //
  // region: Validation
  //

  validateFaultLevels(): void {
    this.validatePhaseFaultLevels();
    this.validateEarthFaultLevels();
  }

  validatePhaseFaultLevels(): void {
    if (this.phaseFaultLevels === null || this.phaseFaultLevelsOptions === undefined) {
      return;
    }

    this.isValidPhaseFaultLevelFaultCurrent = isNumberValid(this.phaseFaultLevels!.faultCurrent, this.phaseFaultLevelsOptions!.faultCurrent);
    this.isValidPhaseFaultLevelPowerFactor = isNumberValid(this.phaseFaultLevels!.powerFactor, this.phaseFaultLevelsOptions!.powerFactor);
    this.isValidPhaseFaultLevelZe = isNumberValid(this.phaseFaultLevels!.ze, this.phaseFaultLevelsOptions!.ze);
    this.isValidPhaseFaultLevelRe = isNumberValid(this.phaseFaultLevels!.re, this.phaseFaultLevelsOptions!.re);
    this.isValidPhaseFaultLevelXe = isNumberValid(this.phaseFaultLevels!.xe, this.phaseFaultLevelsOptions!.xe);
    this.updateIsValidPhaseFaultLevels();
  }

  validateEarthFaultLevels(): void {
    if (this.earthFaultLevels === null || this.earthFaultLevelsOptions === undefined) {
      return;
    }

    this.isValidEarthFaultLevelFaultCurrent = isNumberValid(this.earthFaultLevels!.faultCurrent, this.earthFaultLevelsOptions!.faultCurrent);
    this.isValidEarthFaultLevelPowerFactor = isNumberValid(this.earthFaultLevels!.powerFactor, this.earthFaultLevelsOptions!.powerFactor);
    this.isValidEarthFaultLevelZe = isNumberValid(this.earthFaultLevels!.ze, this.earthFaultLevelsOptions!.ze);
    this.isValidEarthFaultLevelRe = isNumberValid(this.earthFaultLevels!.re, this.earthFaultLevelsOptions!.re);
    this.isValidEarthFaultLevelXe = isNumberValid(this.earthFaultLevels!.xe, this.earthFaultLevelsOptions!.xe);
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
