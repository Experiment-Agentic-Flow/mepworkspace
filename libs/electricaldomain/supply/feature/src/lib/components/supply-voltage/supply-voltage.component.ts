import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { SupplyEntity, update1PhaseVoltage, update3PhaseVoltage } from '@hcworkspace/electricaldomain/supply/data-access';
import { NumberOptions } from "../../../../../../common/data-access/src/lib/common.models";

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

  // Proprieties used for Voltage Validation
  @Input() optionsNominalThreePhaseVoltage: NumberOptions | undefined;
  @Input() optionsNominalSinglePhaseVoltage: NumberOptions | undefined;
  @Output() isValidVoltage = new EventEmitter();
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
      + ", max3pVoltage: "+ this.optionsNominalThreePhaseVoltage.maxValue + ", maxInclusive3pVoltage: " + this.optionsNominalThreePhaseVoltage.maxValueInclusive);

      if(this.isValueValid(this.nominalThreePhaseVoltage, this.optionsNominalThreePhaseVoltage)){
        this.store.dispatch(update1PhaseVoltage({voltage: this.nominalThreePhaseVoltage}));
        this.isValid3pVoltage = true;
        this.isValid1pVoltage = true;
      }
      else{
        this.isValid3pVoltage = false;
      }

      // Update the isValidVoltage output
      this.isValidVoltage.emit(this.isValid1pVoltage && this.isValid3pVoltage)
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
      console.log("min3pVoltage: " + this.optionsNominalSinglePhaseVoltage.minValue + ", minInclusive3pVoltage: " + this.optionsNominalSinglePhaseVoltage.minValueInclusive 
      + ", max3pVoltage: "+ this.optionsNominalSinglePhaseVoltage.maxValue + ", maxInclusive3pVoltage: " + this.optionsNominalSinglePhaseVoltage.maxValueInclusive);

      if(this.isValueValid(this.nominalSinglePhaseVoltage, this.optionsNominalSinglePhaseVoltage)){
        this.store.dispatch(update3PhaseVoltage({voltage: this.nominalSinglePhaseVoltage}));
        this.isValid1pVoltage = true;
        this.isValid3pVoltage = true;
      }
      else{
        this.isValid1pVoltage = false;
      }

      // Update the isValidVoltage output
      this.isValidVoltage.emit(this.isValid1pVoltage && this.isValid3pVoltage)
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
}