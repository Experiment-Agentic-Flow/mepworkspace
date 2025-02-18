import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Store } from '@ngrx/store';
import { decimalPlaceFormatter, isNumberValid } from "../../../../../../common/data-access/src/lib/common.functions";
import { NumberOptions } from "../../../../../../common/data-access/src/lib/common.models";
import { setDepthOfLay, setOverrideCd, setShouldOverrideCd } from "../../../../../data-access/src/lib/+state/cable.actions";
import { CableEntity, InGroundProperties, InGroundPropertiesOptions } from "../../../../../data-access/src/lib/+state/cable.models";

@Component({
	selector: 'mep-cable-depth-of-lay',
  templateUrl: './cable-depth-of-lay.component.html',
  styleUrls: ['./cable-depth-of-lay.component.scss', '../cable/cable.component.scss'],
  standalone: false
})
export class CableDepthOfLayComponent implements OnInit {
  constructor(private readonly store: Store<CableEntity>) {
    this.isValidDepthOfLay = true;
    this.isValidOverrideCd = true;
  }

  @Input() inGroundProperties: InGroundProperties| undefined;
  @Input() inGroundPropertiesOptions: InGroundPropertiesOptions| undefined;
  @Input() calculatedCd: number | undefined;

  @Output() isValid = new EventEmitter();

  isValidDepthOfLay: boolean;
  isValidOverrideCd: boolean;

  ngOnInit(): void {}

  onUpdateDepthOfLay(): void {
    console.log("Entered the \"onUpdateDepthOfLay\" function");

    this.isValidDepthOfLay = isNumberValid(this.inGroundProperties!.depthOfLay, this.inGroundPropertiesOptions!.depthOfLay);

    if(this.isValidDepthOfLay) {
      console.log("Called the \"setDepthOfLay\" action");
      this.store.dispatch(setDepthOfLay({depthOfLay: this.inGroundProperties!.depthOfLay}));
    }

    this.updateIsValid();
  }
  
  onUpdateOverrideCd(): void {
    console.log("Entered the \"onUpdateOverrideCd\" function");

    this.isValidOverrideCd = isNumberValid(this.inGroundProperties!.overrideCd, this.inGroundPropertiesOptions!.overrideCd);

    if(this.isValidOverrideCd) {
      console.log("Called the \"setOverrideCd\" action");
      this.store.dispatch(setOverrideCd({overrideCd: this.inGroundProperties!.overrideCd}));
    }

    this.updateIsValid();
  }

  get uiCalculatedCd(): number | undefined {
    //console.log("get for uiCalculatedCd -> this.calculatedCd: " + this.calculatedCd);
      
    if(this.calculatedCd === null || this.calculatedCd === undefined){
      return undefined;
    }

    var uicalculatedCd = decimalPlaceFormatter(this.calculatedCd, this.inGroundPropertiesOptions!.overrideCd.decimalPlaces);
    //console.log("get for uiCalculatedCd -> uicalculatedCd: " + uicalculatedCd);

    return uicalculatedCd;
  }
  set uiCalculatedCd(value: number | undefined) {
    // set for uiCalculatedCd is not used,
    // but needs to be present so the HTML input, that uses uiCalculatedCd, can work.
  }

  onUpdateShouldOverrideCd(): void {
    console.log("Entered the \"onUpdateShouldOverrideCd\" function");

    console.log("Called the \"setShouldOverrideCd\" action");
    this.store.dispatch(setShouldOverrideCd({shouldOverrideCd: this.inGroundProperties!.shouldOverrideCd}));
  }

  updateIsValid(): void {
    var IsValid = this.isValidDepthOfLay && this.isValidOverrideCd;

    // Update the isValidPhaseFaultLevels output
    this.isValid.emit(IsValid);
  }

  numberValidationError(propertyName: string, includePropertyMeasurementUnit: boolean, propertyMeasurementUnit: string, numberOptions: NumberOptions): string {
    return `numberValidationError with arguments: ${propertyName}, ${includePropertyMeasurementUnit}, ${propertyMeasurementUnit}, ${JSON.stringify(numberOptions)}`;
  }
}