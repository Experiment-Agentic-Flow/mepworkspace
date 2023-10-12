import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyEntity, SupplyFacade, setNumberInParallel } from '@hcworkspace/electricaldomain/supply/data-access';
import { isNumberValid, numberValidationError } from "../../../../../../common/data-access/src/lib/common.functions";
import { Observable } from 'rxjs';

const SINGLE_SUPPLY_MODE = "Single Supply";
const PARALLEL_SUPPLY_MODE = "Parallel Supply";

@Component({
  selector: 'mep-supply-parallel-supplies-modus',
  templateUrl: './supply-parallel-supplies.html',
  styleUrls: ['./supply-parallel-supplies.scss', '../../../../../../common/styles/common.modus.scss'],
})
export class SupplyParallelSuppliesModusComponent implements OnInit {
  constructor(private supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>) {
    this.isValidNumberInParallel = true;
    this.isSingleSupplyParallelMode = true;
    this.parallelMode = "";
    this.numberInParallel$ = supplyFacade.fetchedNumberInParallel$;
    this.numberInParallelOptions$ = supplyFacade.fetchedNumberInParallelOptions$;
this.numberInParallel = 0;

  }

//   @Input() numberInParallel: number | undefined;
numberInParallel$: Observable<number|undefined>;

//   @Input() numberInParallelOptions: NumberOptions | undefined;
numberInParallelOptions$: Observable<NumberOptions|undefined>;

numberInParallel: number;

  @Output() isValid = new EventEmitter();

  isValidNumberInParallel : boolean;

  isSingleSupplyParallelMode : boolean;

  parallelMode : string;

  ngOnInit(): void {
    this.numberInParallel$ = this.supplyFacade.fetchedNumberInParallel$;
    this.numberInParallelOptions$ = this.supplyFacade.fetchedNumberInParallelOptions$;
    this.numberInParallel$.pipe().subscribe(noInPara => this.numberInParallel = noInPara!);

  }

//   get singleSupplyParallelModeText(): string {
//     return SINGLE_SUPPLY_MODE;
//   }

//   get parallelSupplyParallelModeText(): string {
//     return PARALLEL_SUPPLY_MODE;
//   }

//   numberInParallelForParallelSupplyModeValidationError(numberOptions: NumberOptions): string {
//     return numberValidationError("Number in parallel", false, "", numberOptions);
//   }

//   onUpdateParallelMode(): void {
//     console.log("Entered the onUpdateParallelMode");
    
//     var numberInParallel = this.parallelMode === SINGLE_SUPPLY_MODE ? 1 : 2;

//     this.updateNumberInParallel(numberInParallel);
//   }

//   onUpdateNumberInParallelInput(): void {
//     console.log("Entered the onUpdateNumberInParallelInput");
  
//     this.updateNumberInParallel(this.numberInParallel!);
//   }

//   updateNumberInParallel(numberInParallel: number): void {
//     console.log("Entered the \"onUpdateNumberInParallel\" function");
    
//     console.log("numberInParallel: " + numberInParallel);
//     this.numberInParallel = numberInParallel;

//     this.isValidNumberInParallel = isNumberValid(this.numberInParallel!, this.numberInParallelOptions!);

//     if(this.isValidNumberInParallel){
//       this.isSingleSupplyParallelMode = this.numberInParallel === 1;
//       this.parallelMode = this.isSingleSupplyParallelMode ? SINGLE_SUPPLY_MODE : PARALLEL_SUPPLY_MODE;

//       console.log("Called the \"setNumberInParallel\" action");
//       this.store.dispatch(setNumberInParallel({numberInParallel: this.numberInParallel!}));
//     }

//     // Update the isValid output
//     this.isValid.emit(this.isValidNumberInParallel);
//   }

onAddParallelSupply() : void{
    this.numberInParallel += 1;
if(this.numberInParallel <= 20){
    
    this.store.dispatch(setNumberInParallel({numberInParallel: this.numberInParallel}));
} else{
    this.numberInParallel = 20; //Set to Max value
}

}

onRemoveParallelSupply() : void {
    this.numberInParallel -= 1
    if(this.numberInParallel >= 0){
    
        this.store.dispatch(setNumberInParallel({numberInParallel: this.numberInParallel}));
    } else{
        this.numberInParallel = 0; //Set to Min value
    }
}

onUpdateParallelSupply() : void {
    if(this.numberInParallel >= 0 && this.numberInParallel <= 20){
        this.store.dispatch(setNumberInParallel({numberInParallel: this.numberInParallel}));
    }    
}

}