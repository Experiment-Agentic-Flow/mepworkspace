import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { CableEntity, CableThermalInsulation, CableThermalInsulationOptions } from "../../../../../data-access/src/lib/+state/cable.models";
import { NumberOptions } from "../../../../../../common/data-access/src/lib/common.models";
import { isNumberValid, numberValidationError, decimalPlaceFormatter } from "../../../../../../common/data-access/src/lib/common.functions";
import { setDistance, setOverrideCi, setShouldOverrideCi } from "../../../../../data-access/src/lib/+state/cable.actions";

@Component({
  selector: 'mep-cable-distance',
  templateUrl: './cable-distance.component.html',
  styleUrls: ['./cable-distance.component.scss', '../cable/cable.component.scss'],
})
export class CableDistanceComponent implements OnInit {
  constructor(private readonly store: Store<CableEntity>) {
    this.isValidDistance = true;
    this.isValidOverrideCi = true;
  }

  @Input() thermalInsulation: CableThermalInsulation| undefined;
  @Input() thermalInsulationOptions: CableThermalInsulationOptions| undefined;
  @Input() calculatedCi: number | undefined;

  @Output() isValid = new EventEmitter();

  isValidDistance: boolean;
  isValidOverrideCi: boolean;

  ngOnInit(): void {}

  onUpdateDistance(): void {
    console.log("Entered the \"onUpdateDistance\" function");

    this.isValidDistance = isNumberValid(this.thermalInsulation!.distance, this.thermalInsulationOptions!.distance);

    if(this.isValidDistance) {
      console.log("Called the \"setDistance\" action");
      this.store.dispatch(setDistance({distance: this.thermalInsulation!.distance}));
    }

    this.updateIsValid();
  }
  
  onUpdateOverrideCi(): void {
    console.log("Entered the \"onUpdateOverrideCi\" function");

    this.isValidOverrideCi = isNumberValid(this.thermalInsulation!.overrideCi, this.thermalInsulationOptions!.overrideCi);

    if(this.isValidOverrideCi) {
      console.log("Called the \"setOverrideCi\" action");
      this.store.dispatch(setOverrideCi({overrideCi: this.thermalInsulation!.overrideCi}));
    }

    this.updateIsValid();
  }

  get uiCalculatedCi(): number | undefined {
    //console.log("get for uiCalculatedCi -> this.calculatedCi: " + this.calculatedCi);
      
    if(this.calculatedCi === null || this.calculatedCi === undefined){
      return undefined;
    }

    var uicalculatedCi = decimalPlaceFormatter(this.calculatedCi, this.thermalInsulationOptions!.overrideCi.decimalPlaces);
    //console.log("get for uiCalculatedCi -> uicalculatedCi: " + uicalculatedCi);

    return uicalculatedCi;
  }
  set uiCalculatedCi(value: number | undefined) {
    // set for uiCalculatedCi is not used,
    // but needs to be present so the HTML input, that uses uiCalculatedCi, can work.
  }

  onUpdateShouldOverrideCi(): void {
    console.log("Entered the \"onUpdateShouldOverrideCi\" function");

    console.log("Called the \"setShouldOverrideCi\" action");
    this.store.dispatch(setShouldOverrideCi({shouldOverrideCi: this.thermalInsulation!.shouldOverrideCi}));
  }

  updateIsValid(): void {
    var IsValid = this.isValidDistance && this.isValidOverrideCi;

    // Update the isValidPhaseFaultLevels output
    this.isValid.emit(IsValid);
  }

  numberValidationError(propertyName: string, includePropertyMeasurementUnit: boolean, propertyMeasurementUnit: string, numberOptions: NumberOptions): string {
    return numberValidationError(propertyName, includePropertyMeasurementUnit, propertyMeasurementUnit, numberOptions);
  }
}
