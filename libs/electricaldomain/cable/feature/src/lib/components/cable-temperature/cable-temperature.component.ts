import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { CableEntity, CableThermalProperties, CableThermalPropertiesOptions } from "../../../../../data-access/src/lib/+state/cable.models";
import { NumberOptions } from "../../../../../../common/data-access/src/lib/common.models";
import { isNumberValid, numberValidationError, decimalPlaceFormatter } from "../../../../../../common/data-access/src/lib/common.functions";
import { setTemperature, setOverrideCa, setShouldOverrideCa } from "../../../../../data-access/src/lib/+state/cable.actions";
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';

@Component({
  selector: 'mep-cable-temperature',
  templateUrl: './cable-temperature.component.html',
  styleUrls: ['./cable-temperature.component.scss', '../cable/cable.component.scss'],
})
export class CableTemperatureComponent implements OnInit {
  constructor(private cableFacade: CableFacade, private readonly store: Store<CableEntity>) {
    this.isValidTemperature = true;
    this.isValidOverrideCa = true;

    this.initialize();
  }

  cableThermalSettings: CableThermalProperties | undefined;
  cableThermalSettingsOptions: CableThermalPropertiesOptions | undefined;
  calculatedCa: number | undefined;

  @Output() isValid = new EventEmitter();

  isValidTemperature: boolean;
  isValidOverrideCa: boolean;

  ngOnInit(): void { }

  initialize(): void {
    this.cableFacade.fetchedCable$.pipe().subscribe((cable => {
      //console.log('%cIn fetchedCable$.pipe() in mep-cable-distance', 'background: black; color: LightGreen');

      if (cable !== null && cable !== undefined) {
        this.cableThermalSettings = cable.cableThermalSettings;
      }
    }));

    this.cableFacade.fetchedCableThermalSettingsOptions$.pipe().subscribe(cableThermalSettingsOptions => {
      //console.log('%cIn fetchedthermalInsulationOptions$.pipe() in mep-cable-distance', 'background: black; color: LightGreen');

      this.cableThermalSettingsOptions = cableThermalSettingsOptions;
    });


    this.cableFacade.fetchedCalculatedCa$.pipe().subscribe(calculatedCa => {
      // console.log('%cIn fetchedCalculatedCa$.pipe()', 'background: black; color: LightGreen');
      // console.log("calculatedCa: ", calculatedCa);

      this.calculatedCa = calculatedCa;
    })
  }

  showOverrideCaSection(): boolean {
    return this.cableThermalSettings !== undefined &&
      this.cableThermalSettingsOptions!.overrideCa !== undefined &&
      this.cableThermalSettingsOptions!.overrideCa.available &&
      this.cableThermalSettings!.shouldOverrideCa;
  }

  onUpdateTemperature(): void {
    console.log("Entered the \"onUpdateTemperature\" function");

    this.isValidTemperature = isNumberValid(this.cableThermalSettings!.temperature, this.cableThermalSettingsOptions!.temperature!);

    if (this.isValidTemperature) {
      console.log("Called the \"setTemperature\" action");
      this.store.dispatch(setTemperature({ temperature: this.cableThermalSettings!.temperature! }));
    }

    this.updateIsValid();
  }

  onUpdateOverrideCa(): void {
    console.log("Entered the \"onUpdateOverrideCa\" function");

    this.isValidOverrideCa = isNumberValid(this.cableThermalSettings!.overrideCa, this.cableThermalSettingsOptions!.overrideCa!);

    if (this.isValidOverrideCa) {
      console.log("Called the \"setOverrideCa\" action");
      this.store.dispatch(setOverrideCa({ overrideCa: this.cableThermalSettings!.overrideCa }));
    }

    this.updateIsValid();
  }

  get uiCalculatedCa(): number | undefined {
    //console.log("get for uiCalculatedCa -> this.calculatedCa: " + this.calculatedCa);

    if (this.calculatedCa === null || this.calculatedCa === undefined) {
      return undefined;
    }

    var uicalculatedCa = decimalPlaceFormatter(this.calculatedCa, this.cableThermalSettingsOptions!.overrideCa!.decimalPlaces);
    //console.log("get for uiCalculatedCa -> uicalculatedCa: " + uicalculatedCa);

    return uicalculatedCa;
  }

  set uiCalculatedCa(value: number | undefined) {
    // set for uiCalculatedCa is not used,
    // but needs to be present so the HTML input, that uses uiCalculatedCa, can work.
  }

  onUpdateShouldOverrideCa(): void {
    console.log("Entered the \"onUpdateShouldOverrideCa\" function");

    console.log("Called the \"setShouldOverrideCa\" action");
    this.store.dispatch(setShouldOverrideCa({ shouldOverrideCa: this.cableThermalSettings!.shouldOverrideCa }));
  }

  updateIsValid(): void {
    var IsValid = this.isValidTemperature && this.isValidOverrideCa;

    // Update the isValidPhaseFaultLevels output
    this.isValid.emit(IsValid);
  }

  numberValidationError(propertyName: string, includePropertyMeasurementUnit: boolean, propertyMeasurementUnit: string, numberOptions: NumberOptions): string {
    return numberValidationError(propertyName, includePropertyMeasurementUnit, propertyMeasurementUnit, numberOptions);
  }
}
