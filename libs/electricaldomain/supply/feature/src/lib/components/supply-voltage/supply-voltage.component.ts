import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { SupplyEntity, update1PhaseVoltage, update3PhaseVoltage } from '@hcworkspace/electricaldomain/supply/data-access';
import { NumberOptions } from "../../../../../../common/data-access/src/lib/common.models";
import { SupplyComponent } from "../supply/supply.component";

@Component({
  selector: 'mep-supply-voltage',
  templateUrl: './supply-voltage.component.html',
  styleUrls: ['./supply-voltage.component.scss', '../supply/supply.component.scss'],
})
export class SupplyVoltageComponent implements OnInit {
  constructor(private readonly store: Store<SupplyEntity>) {
    // Proprieties used for Voltage Validation
    this.isValid3pVoltage = true;
    this.isValid1pVoltage = true;
  }

  // Nominal Three Phase Voltage properties and methods
  @Input() nominalThreePhaseVoltage: number | undefined;
  @Output() changeNominalThreePhaseVoltage = new EventEmitter();

  // Nominal Single Phase Voltage properties and methods
  @Input() nominalSinglePhaseVoltage: number | undefined;
  @Output() changeNominalSinglePhaseVoltage = new EventEmitter();

  @Input() phase: number | undefined;
  @Input() optionsNominalThreePhaseVoltage: NumberOptions | undefined;
  @Input() optionsNominalSinglePhaseVoltage: NumberOptions | undefined;

  @Output() changeIsValid3pVoltage = new EventEmitter();
  @Output() changeIsValid1pVoltage = new EventEmitter();
  isValid3pVoltage: boolean;
  isValid1pVoltage: boolean;

  ngOnInit(): void {}

  onUpdate3pVoltage(): void {
    console.log("Entered the \"onUpdate3pVoltage\" function");
    //console.log(event);

    //Update the nominalThreePhaseVoltage output
    this.changeNominalThreePhaseVoltage.emit(this.nominalThreePhaseVoltage)

    console.log("The new 3p Voltage is: " + this.nominalThreePhaseVoltage);
    if(this.nominalThreePhaseVoltage !== undefined && this.nominalThreePhaseVoltage !== null){
      if(this.optionsNominalThreePhaseVoltage === undefined || this.optionsNominalThreePhaseVoltage === null){
        console.log("Validation limit values from the service are undefined, so we use the Validation default limit values.");
        this.optionsNominalThreePhaseVoltage = { minValue: 2, minValueInclusive: true, maxValue: 1150, maxValueInclusive: true} as NumberOptions;
      }
      console.log("min3pVoltage: " + this.optionsNominalThreePhaseVoltage.minValue + ", minInclusive3pVoltage: " + this.optionsNominalThreePhaseVoltage.minValueInclusive 
      + ", max3pVoltage: "+ this.optionsNominalThreePhaseVoltage.maxValue + ", maxInclusive3pVoltage: " + this.optionsNominalThreePhaseVoltage.maxValueInclusive
      + ", optionsAvailable3pVoltage: " + this.optionsNominalThreePhaseVoltage.available
      + ", optionsNotAvailableReason3pVoltage: " + this.optionsNominalThreePhaseVoltage.notAvailableReason);

      if(this.isValueValid(this.nominalThreePhaseVoltage, this.optionsNominalThreePhaseVoltage)){
        console.log("Called the \"update1PhaseVoltage\" service");
        this.store.dispatch(update1PhaseVoltage({voltage: this.nominalThreePhaseVoltage}));
        
        this.isValid3pVoltage = true;

        this.isValid1pVoltage = true;
        // Update the changeIsValid1pVoltage output
        this.changeIsValid1pVoltage.emit(this.isValid1pVoltage);
      }
      else{
        this.isValid3pVoltage = false;
      }

      // Update the changeIsValid3pVoltage and changeIsValid1pVoltage outputs
      this.changeIsValid3pVoltage.emit(this.isValid3pVoltage);
    }
  }

  onUpdate1pVoltage(): void {
    console.log("Entered the \"onUpdate1pVoltage\" function");
    //console.log(event);

    //Update the nominalSinglePhaseVoltage output
    this.changeNominalSinglePhaseVoltage.emit(this.nominalSinglePhaseVoltage)

    console.log("The new 1p Voltage is: " + this.nominalSinglePhaseVoltage);
    if(this.nominalSinglePhaseVoltage !== undefined && this.nominalSinglePhaseVoltage !== null){
      if(this.optionsNominalSinglePhaseVoltage === undefined || this.optionsNominalSinglePhaseVoltage === null){
        console.log("Validation limit values from the service are undefined, so we use the Validation default limit values.");
        this.optionsNominalSinglePhaseVoltage = { minValue: 1, minValueInclusive: true, maxValue: 664, maxValueInclusive: true} as NumberOptions;
      }
      console.log("min1pVoltage: " + this.optionsNominalSinglePhaseVoltage.minValue + ", minInclusive1pVoltage: " + this.optionsNominalSinglePhaseVoltage.minValueInclusive 
      + ", max1pVoltage: "+ this.optionsNominalSinglePhaseVoltage.maxValue + ", maxInclusive1pVoltage: " + this.optionsNominalSinglePhaseVoltage.maxValueInclusive
      + ", optionsAvailable1pVoltage: " + this.optionsNominalSinglePhaseVoltage.available
      + ", optionsNotAvailableReason1pVoltage: " + this.optionsNominalSinglePhaseVoltage.notAvailableReason);

      if(this.isValueValid(this.nominalSinglePhaseVoltage, this.optionsNominalSinglePhaseVoltage)){
        this.isValid1pVoltage = true;

        if(SupplyComponent.isThreePhase(this.phase!)){
          console.log("Called the \"update3PhaseVoltage\" service");
          this.store.dispatch(update3PhaseVoltage({voltage: this.nominalSinglePhaseVoltage}));
          this.isValid3pVoltage = true;
          // Update the changeIsValid3pVoltage output
          this.changeIsValid3pVoltage.emit(this.isValid3pVoltage);
        }
      }
      else{
        this.isValid1pVoltage = false;
      }

      // Update the changeIsValid1pVoltage output
      this.changeIsValid1pVoltage.emit(this.isValid1pVoltage);
    }
  }

  isValueValid(value: number, numberOptions: NumberOptions): boolean {
    if(numberOptions.minValueInclusive && value < numberOptions.minValue){
      return false;
    }

    if(!numberOptions.minValueInclusive && value <= numberOptions.minValue){
      return false;
    }

    if(numberOptions.maxValueInclusive && value > numberOptions.maxValue){
      return false;
    }

    if(!numberOptions.maxValueInclusive && value >= numberOptions.maxValue){
      return false;
    }

    return true;
  }

  voltageValidationError(threePhase: boolean, numberOptions: NumberOptions | undefined): string {
    return (threePhase ? "3p Voltage must be " : "1p Voltage must be ") +
    (numberOptions!.minValueInclusive ? 'greater than or equal to ' : 'greater than ') + numberOptions!.minValue + " V and " +
    (numberOptions!.maxValueInclusive ? 'less than or equal to ' : 'less than ') + numberOptions!.maxValue + " V.";
  }

  show3pVoltageValidationError(): boolean {
    return SupplyComponent.isThreePhase(this.phase!) && !this.isValid3pVoltage;
  }

  hideEntireVoltageForm(): boolean {
    var showEntireVoltageForm = this.optionsNominalSinglePhaseVoltage !== undefined && this.optionsNominalSinglePhaseVoltage.available;

    if(!showEntireVoltageForm){
      console.log(this.hideEntireVoltageFormReason());
    }

    return !showEntireVoltageForm;
  }

  hide3pVoltageForm(): boolean {
    var show3pVoltageForm = SupplyComponent.isThreePhase(this.phase!) && this.optionsNominalThreePhaseVoltage !== undefined && this.optionsNominalThreePhaseVoltage.available;
    if(!show3pVoltageForm){
      console.log(this.hide3pVoltageFormReason());
    }
    return !show3pVoltageForm;
  }

  hideEntireVoltageFormReason(): string {
    return "The entire Voltage form is hidden owing to the fact that:\n" + this.hideVoltageFormReasonRelatedToOptions();
  }

  hide3pVoltageFormReason(): string {
    var hide3pVoltageFormReason = "The 3p Voltage form is hidden owing to the fact that:\n";

    if(!SupplyComponent.isThreePhase(this.phase!)){
      hide3pVoltageFormReason += "- Phase should be three phase.\n"
    }
    
    hide3pVoltageFormReason += this.hideVoltageFormReasonRelatedToOptions();

    return hide3pVoltageFormReason;
  }

  hideVoltageFormReasonRelatedToOptions(): string {
    var hideVoltageFormReason = "";

    if(this.optionsNominalThreePhaseVoltage === undefined){
      hideVoltageFormReason += "- Options for nominal three phase voltage are undefined";
    }
    else if(!this.optionsNominalThreePhaseVoltage.available){
      hideVoltageFormReason += "- Options for nominal three phase voltage are not available";

      if(this.optionsNominalThreePhaseVoltage.notAvailableReason !== null &&
        this.optionsNominalThreePhaseVoltage.notAvailableReason.length !== 0){
        hideVoltageFormReason += " because: " + this.optionsNominalThreePhaseVoltage.notAvailableReason + ".\n";
      }
      else{
        hideVoltageFormReason += "\n"
      }
    }

    if(this.optionsNominalSinglePhaseVoltage === undefined){
      hideVoltageFormReason += "- Options for nominal single phase voltage are undefined";
    }
    else if(!this.optionsNominalSinglePhaseVoltage.available){
      hideVoltageFormReason += "- Options for nominal single phase voltage are not available";

      if(this.optionsNominalSinglePhaseVoltage.notAvailableReason !== null &&
        this.optionsNominalSinglePhaseVoltage.notAvailableReason.length !== 0){
        hideVoltageFormReason += " because " + this.optionsNominalSinglePhaseVoltage.notAvailableReason + ".\n";
      }
      else{
        hideVoltageFormReason += "\n"
      }
    }

    return hideVoltageFormReason;
  }
}