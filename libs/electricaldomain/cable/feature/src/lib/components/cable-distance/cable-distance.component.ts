import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Store } from '@ngrx/store';
import { decimalPlaceFormatter, isNumberValid } from "../../../../../../common/data-access/src/lib/common.functions";
import { NumberOptions } from "../../../../../../common/data-access/src/lib/common.models";
import { setDistance, setOverrideCi, setShouldOverrideCi } from "../../../../../data-access/src/lib/+state/cable.actions";
import { CableFacade } from "../../../../../data-access/src/lib/+state/cable.facade";
import { CableEntity, CableThermalInsulation, CableThermalInsulationOptions } from "../../../../../data-access/src/lib/+state/cable.models";

@Component({
	selector: 'mep-cable-distance',
  templateUrl: './cable-distance.component.html',
  styleUrls: ['./cable-distance.component.scss', '../cable/cable.component.scss'],
  standalone: false
})
export class CableDistanceComponent implements OnInit {
  constructor(private cableFacade: CableFacade, private readonly store: Store<CableEntity>) {
    this.isValidDistance = true;
    this.isValidOverrideCi = true;

    this.initialize();
  }

  @Output() isValid = new EventEmitter();

  thermalInsulation: CableThermalInsulation | undefined;
  thermalInsulationOptions: CableThermalInsulationOptions | undefined;
  calculatedCi: number | undefined;

  isValidDistance: boolean;
  isValidOverrideCi: boolean;

  ngOnInit(): void {}
  
  initialize(): void {
    //console.log('initialize in mep-cable-distance');

    this.cableFacade.fetchedCable$.pipe().subscribe((cable => {
      //console.log('%cIn fetchedCable$.pipe() in mep-cable-distance', 'background: black; color: LightGreen');

      if(cable !== null && cable !== undefined){
        this.thermalInsulation = cable.thermalInsulation;
      }
    }));

    this.cableFacade.fetchedthermalInsulationOptions$.pipe().subscribe(thermalInsulationOpts => {
      //console.log('%cIn fetchedthermalInsulationOptions$.pipe() in mep-cable-distance', 'background: black; color: LightGreen');
      
      this.thermalInsulationOptions = thermalInsulationOpts;
    });

    this.cableFacade.fetchedCalculatedCi$.pipe().subscribe(calculatedCi => {
      //console.log('%cIn fetchedCalculatedCi$.pipe() in mep-cable-distance', 'background: black; color: LightGreen');
      //console.log("calculatedCi: ", calculatedCi);

      this.calculatedCi = calculatedCi;
    });
  }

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

    var uiCalculatedCi = decimalPlaceFormatter(this.calculatedCi, this.thermalInsulationOptions!.overrideCi.decimalPlaces);
    //console.log("get for uiCalculatedCi -> uiCalculatedCi: " + uiCalculatedCi);

    return uiCalculatedCi;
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
    return `numberValidationError with arguments: ${propertyName}, ${includePropertyMeasurementUnit}, ${propertyMeasurementUnit}, ${JSON.stringify(numberOptions)}`;
  }
}
