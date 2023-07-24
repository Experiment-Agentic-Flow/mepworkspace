import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { CableEntity, InGroundProperties, InGroundPropertiesOptions } from "../../../../../data-access/src/lib/+state/cable.models";
import { NumberOptions } from "../../../../../../common/data-access/src/lib/common.models";
import { isNumberValid, numberValidationError, decimalPlaceFormatter } from "../../../../../../common/data-access/src/lib/common.functions";
import { setSoilThermalResistivity, setOverrideCs, setShouldOverrideCs } from "../../../../../data-access/src/lib/+state/cable.actions";

@Component({
  selector: 'mep-cable-soil-thermal-resistivity',
  templateUrl: './cable-soil-thermal-resistivity.component.html',
  styleUrls: ['./cable-soil-thermal-resistivity.component.scss', '../cable/cable.component.scss'],
})
export class CableSoilThermalResistivityComponent implements OnInit {
  constructor(private readonly store: Store<CableEntity>) {
    this.isValidSoilThermalResistivity = true;
    this.isValidOverrideCs = true;
  }

  @Input() inGroundProperties: InGroundProperties| undefined;
  @Input() inGroundPropertiesOptions: InGroundPropertiesOptions| undefined;
  @Input() calculatedCs: number | undefined;

  @Output() isValid = new EventEmitter();

  isValidSoilThermalResistivity: boolean;
  isValidOverrideCs: boolean;

  ngOnInit(): void {}

  showOverrideCsSection(): boolean {
    return this.inGroundPropertiesOptions !== undefined &&
    this.inGroundPropertiesOptions.overrideCs !== undefined && this.inGroundPropertiesOptions.overrideCs.available && this.inGroundProperties!.shouldOverrideCs;
  }

  showOverrideCsNumberSection(): boolean {
    return this.showOverrideCsSection() && !this.inGroundPropertiesOptions!.overrideCsSelection.available;
  }

  showOverrideCsSelectionSection(): boolean {
    return this.showOverrideCsSection() && this.inGroundPropertiesOptions!.overrideCsSelection.available;
  }

  onUpdateSoilThermalResistivity(): void {
    console.log("Entered the \"onUpdateSoilThermalResistivity\" function");

    this.isValidSoilThermalResistivity = isNumberValid(this.inGroundProperties!.soilThermalResistivity, this.inGroundPropertiesOptions!.soilThermalResistivity);

    if(this.isValidSoilThermalResistivity) {
      console.log("Called the \"setSoilThermalResistivity\" action");
      this.store.dispatch(setSoilThermalResistivity({soilThermalResistivity: this.inGroundProperties!.soilThermalResistivity}));
    }

    this.updateIsValid();
  }
  
  onUpdateOverrideCsNumber(): void {
    console.log("Entered the \"onUpdateOverrideCsNumber\" function");

    this.isValidOverrideCs = isNumberValid(this.inGroundProperties!.overrideCs, this.inGroundPropertiesOptions!.overrideCs);

    if(this.isValidOverrideCs) {
      console.log("Called the \"setOverrideCs\" action");
      this.store.dispatch(setOverrideCs({overrideCs: this.inGroundProperties!.overrideCs}));
    }

    this.updateIsValid();
  }

  onUpdateOverrideCsSelection(): void {
    console.log("Entered the \"onUpdateOverrideCsSelection\" function");

    //TODO
    //TODO
    //TODO

    //console.log("Called the \"setOverrideCs\" action");
    //this.store.dispatch(setOverrideCs({overrideCs: this.inGroundProperties!.overrideCs}));
  }

  get uiCalculatedCs(): number | undefined {
    //console.log("get for uiCalculatedCs -> this.calculatedCs: " + this.calculatedCs);
      
    if(this.calculatedCs === null || this.calculatedCs === undefined){
      return undefined;
    }

    var uicalculatedCs = decimalPlaceFormatter(this.calculatedCs, this.inGroundPropertiesOptions!.overrideCs.decimalPlaces);
    //console.log("get for uiCalculatedCs -> uicalculatedCs: " + uicalculatedCs);

    return uicalculatedCs;
  }
  set uiCalculatedCs(value: number | undefined) {
    // set for uiCalculatedCs is not used,
    // but needs to be present so the HTML input, that uses uiCalculatedCs, can work.
  }

  onUpdateShouldOverrideCs(): void {
    console.log("Entered the \"onUpdateShouldOverrideCs\" function");

    console.log("Called the \"setShouldOverrideCs\" action");
    this.store.dispatch(setShouldOverrideCs({shouldOverrideCs: this.inGroundProperties!.shouldOverrideCs}));
  }

  updateIsValid(): void {
    var IsValid = this.isValidSoilThermalResistivity && this.isValidOverrideCs;

    // Update the isValidPhaseFaultLevels output
    this.isValid.emit(IsValid);
  }

  numberValidationError(propertyName: string, includePropertyMeasurementUnit: boolean, propertyMeasurementUnit: string, numberOptions: NumberOptions): string {
    return numberValidationError(propertyName, includePropertyMeasurementUnit, propertyMeasurementUnit, numberOptions);
  }
}