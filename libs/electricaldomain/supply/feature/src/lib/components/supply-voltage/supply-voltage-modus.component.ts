import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { SupplyEntity, set3PhaseVoltage, set1PhaseVoltage, SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { NumberOptions } from "../../../../../../common/data-access/src/lib/common.models";
import { isNumberValid, numberValidationError } from "../../../../../../common/data-access/src/lib/common.functions";

@Component({
  selector: 'mep-supply-voltage-modus',
  templateUrl: './supply-voltage-modus.component.html',
  styleUrls: ['./supply-voltage-modus.component.scss', '../../../../../../common/styles/common.modus.scss'],
})
export class SupplyVoltageModusComponent implements OnInit {
  constructor(private readonly supplyFacade : SupplyFacade, private readonly store: Store<SupplyEntity>) {
    // Proprieties used for Voltage Validation
    this.isValid3pVoltage = true;
    this.isValid1pVoltage = true;
  }

  nominalThreePhaseVoltage: number | undefined;
  nominalSinglePhaseVoltage: number | undefined;
  optionsNominalThreePhaseVoltage: NumberOptions | undefined;
  optionsNominalSinglePhaseVoltage: NumberOptions | undefined;

  // @Output() changeIsValid3pVoltage = new EventEmitter();
  // @Output() changeIsValid1pVoltage = new EventEmitter();

  isValid3pVoltage: boolean;
  isValid1pVoltage: boolean;

  ngOnInit(): void {
    this.supplyFacade.fetchedSupply$.pipe().subscribe(supply => {
      this.nominalSinglePhaseVoltage = supply?.nominalSinglePhaseVoltage,
      this.nominalThreePhaseVoltage = supply?.nominalThreePhaseVoltage
    });


this.supplyFacade.fetchedNominalSinglePhaseVoltageOptions$.pipe().subscribe(opts => this.optionsNominalSinglePhaseVoltage = opts);
this.supplyFacade.fetchedNominalThreePhaseVoltageOptions$.pipe().subscribe(opts => this.optionsNominalThreePhaseVoltage = opts);

    this.isValid3pVoltage = isNumberValid(this.nominalThreePhaseVoltage!, this.optionsNominalThreePhaseVoltage!);
    this.isValid1pVoltage = isNumberValid(this.nominalSinglePhaseVoltage!, this.optionsNominalSinglePhaseVoltage!);

    // Update the changeIsValid3pVoltage and changeIsValid1pVoltage outputs
    // this.changeIsValid3pVoltage.emit(this.isValid3pVoltage);
    // this.changeIsValid1pVoltage.emit(this.isValid1pVoltage);
  }

  onUpdate3pVoltage(): void {
    console.log("Entered the \"onUpdate3pVoltage\" function");
    //console.log(event);

    console.log("The new 3p Voltage is: " + this.nominalThreePhaseVoltage);

    console.log("min3pVoltage: " + this.optionsNominalThreePhaseVoltage!.minValue + ", minInclusive3pVoltage: " + this.optionsNominalThreePhaseVoltage!.minValueInclusive 
    + ", max3pVoltage: "+ this.optionsNominalThreePhaseVoltage!.maxValue + ", maxInclusive3pVoltage: " + this.optionsNominalThreePhaseVoltage!.maxValueInclusive
    + ", optionsAvailable3pVoltage: " + this.optionsNominalThreePhaseVoltage!.available
    + ", optionsNotAvailableReason3pVoltage: " + this.optionsNominalThreePhaseVoltage!.notAvailableReason);

    this.isValid3pVoltage = isNumberValid(this.nominalThreePhaseVoltage!, this.optionsNominalThreePhaseVoltage!)
    if(this.isValid3pVoltage){
      console.log("Called the \"set3PhaseVoltage\" action");
      this.store.dispatch(set3PhaseVoltage({voltage: this.nominalThreePhaseVoltage!}));
      
      this.isValid1pVoltage = true;
      // Update the changeIsValid1pVoltage output
      //this.changeIsValid1pVoltage.emit(this.isValid1pVoltage);
    }

    // Update the changeIsValid3pVoltage output
    //this.changeIsValid3pVoltage.emit(this.isValid3pVoltage);
  }

  onUpdate1pVoltage(): void {
    console.log("Entered the \"onUpdate1pVoltage\" function");
    //console.log(event);

    console.log("The new 1p Voltage is: " + this.nominalSinglePhaseVoltage);
    console.log("min1pVoltage: " + this.optionsNominalSinglePhaseVoltage!.minValue + ", minInclusive1pVoltage: " + this.optionsNominalSinglePhaseVoltage!.minValueInclusive 
    + ", max1pVoltage: "+ this.optionsNominalSinglePhaseVoltage!.maxValue + ", maxInclusive1pVoltage: " + this.optionsNominalSinglePhaseVoltage!.maxValueInclusive
    + ", optionsAvailable1pVoltage: " + this.optionsNominalSinglePhaseVoltage!.available
    + ", optionsNotAvailableReason1pVoltage: " + this.optionsNominalSinglePhaseVoltage!.notAvailableReason);

    this.isValid1pVoltage = isNumberValid(this.nominalSinglePhaseVoltage!, this.optionsNominalSinglePhaseVoltage!)
    if(this.isValid1pVoltage){
      console.log("Called the \"set1PhaseVoltage\" action");
      this.store.dispatch(set1PhaseVoltage({voltage: this.nominalSinglePhaseVoltage!}));
    
      this.isValid3pVoltage = true;
      // Update the changeIsValid3pVoltage output
      //this.changeIsValid3pVoltage.emit(this.isValid3pVoltage);
    }

    // Update the changeIsValid1pVoltage output
    //this.changeIsValid1pVoltage.emit(this.isValid1pVoltage);
  }

  voltageValidationError(threePhase: boolean, numberOptions: NumberOptions): string {
    return numberValidationError((threePhase ? "3p Voltage" : "1p Voltage"), true, "V", numberOptions!);
  }

  show3pVoltageValidationError(): boolean {
    return this.optionsNominalSinglePhaseVoltage !== undefined && this.optionsNominalSinglePhaseVoltage.available && 
      !isNumberValid(this.nominalThreePhaseVoltage!, this.optionsNominalThreePhaseVoltage!);
  }

  show1pVoltageValidationError(): boolean {
    if(this.nominalSinglePhaseVoltage === undefined || this.optionsNominalSinglePhaseVoltage === undefined ){
      return false;
    }
    if(this.optionsNominalSinglePhaseVoltage.minValueInclusive === undefined || this.optionsNominalSinglePhaseVoltage.maxValueInclusive){
      return false;
    }
    return !isNumberValid(this.nominalSinglePhaseVoltage, this.optionsNominalSinglePhaseVoltage);
  }

  hideEntireVoltageForm(): boolean {
    var showEntireVoltageForm = this.optionsNominalSinglePhaseVoltage !== undefined && this.optionsNominalSinglePhaseVoltage.available;

    if(!showEntireVoltageForm){
      console.log(this.hideEntireVoltageFormReason());
    }

    return !showEntireVoltageForm;
  }

  hide3pVoltageForm(): boolean {
    var show3pVoltageForm = this.optionsNominalThreePhaseVoltage !== undefined && this.optionsNominalThreePhaseVoltage.available;
    if(!show3pVoltageForm){
      //console.log(this.hide3pVoltageFormReason());
    }
    return !show3pVoltageForm;
  }

  hideEntireVoltageFormReason(): string {
    return "The entire Voltage form is hidden owing to the fact that:\n" + this.hideVoltageFormReasonRelatedToOptions();
  }

  hide3pVoltageFormReason(): string {
    var hide3pVoltageFormReason = "The 3p Voltage form is hidden owing to the fact that:\n";
    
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