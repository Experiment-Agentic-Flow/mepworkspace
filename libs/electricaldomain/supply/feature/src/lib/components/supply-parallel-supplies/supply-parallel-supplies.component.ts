import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyEntity, setNumberInParallel } from '@hcworkspace/electricaldomain/supply/data-access';
import { isNumberValid, numberValidationError } from "../../../../../../common/data-access/src/lib/common.functions";

const SINGLE_SUPPLY_MODE = "Single Supply";
const PARALLEL_SUPPLY_MODE = "Parallel Supply";

@Component({
  selector: 'mep-supply-parallel-supplies',
  templateUrl: './supply-parallel-supplies.component.html',
  styleUrls: ['./supply-parallel-supplies.component.scss', '../supply/supply.component.scss'],
})
export class SupplyParallelSuppliesComponent implements OnInit {
  constructor(private readonly store: Store<SupplyEntity>) {
    this.isValidNumberInParallel = true;
    this.isSingleSupplyParallelMode = true;
    this.parallelMode = "";
  }

  @Input() numberInParallel: number | undefined;

  @Input() numberInParallelOptions: NumberOptions | undefined;

  @Output() isValid = new EventEmitter();

  isValidNumberInParallel : boolean;

  isSingleSupplyParallelMode : boolean;

  parallelMode : string;

  ngOnInit(): void {
    this.isSingleSupplyParallelMode = this.numberInParallel === 1;

    this.parallelMode = this.isSingleSupplyParallelMode ? SINGLE_SUPPLY_MODE : PARALLEL_SUPPLY_MODE;

    this.isValidNumberInParallel = isNumberValid(this.numberInParallel!, this.numberInParallelOptions!)

    // Update the isValid output
    this.isValid.emit(this.isValidNumberInParallel);
  }

  get singleSupplyParallelModeText(): string {
    return SINGLE_SUPPLY_MODE;
  }

  get parallelSupplyParallelModeText(): string {
    return PARALLEL_SUPPLY_MODE;
  }

  numberInParallelForParallelSupplyModeValidationError(numberOptions: NumberOptions): string {
    if(this.isSingleSupplyParallelMode){
      return "";
    }
    
    var numberOptionsDeepClone = (JSON.parse(JSON.stringify(numberOptions)));

    // When the number of parallel supplies is different from 1 this means that we are not in the "Single Supply" parallel mode, but in the "Parallel Supplies" parallel mode,
    // thus the minimum values for parallel supplies can not be of value 1 anymore and we have to change it to the value of 2.
    // Ending remark: This code is used only for the purpose of creating an error message.
    if(numberOptionsDeepClone.minValue === 1 && numberOptionsDeepClone.minValueInclusive){
      numberOptionsDeepClone.minValue = 2;
    }

    return numberValidationError("Number in parallel", false, "", numberOptionsDeepClone!);
  }

  onUpdateParallelMode(): void {
    console.log("Entered the onUpdateParallelMode");
    
    var numberInParallel = this.parallelMode === SINGLE_SUPPLY_MODE ? 1 : 2;

    this.updateNumberInParallel(numberInParallel);
  }

  onUpdateNumberInParallelInput(): void {
    console.log("Entered the onUpdateNumberInParallelInput");
  
    this.updateNumberInParallel(this.numberInParallel!);
  }

  updateNumberInParallel(numberInParallel: number): void {
    console.log("Entered the \"onUpdateNumberInParallel\" function");
    
    console.log("numberInParallel: " + numberInParallel);
    this.numberInParallel = numberInParallel;

    this.isSingleSupplyParallelMode = this.numberInParallel === 1;

    this.isValidNumberInParallel = isNumberValid(this.numberInParallel!, this.numberInParallelOptions!);

    if(this.isValidNumberInParallel){
      console.log("Called the \"setNumberInParallel\" action");
      this.store.dispatch(setNumberInParallel({numberInParallel: this.numberInParallel!}));
    }

    // Update the isValid output
    this.isValid.emit(this.isValidNumberInParallel);
  }
}
