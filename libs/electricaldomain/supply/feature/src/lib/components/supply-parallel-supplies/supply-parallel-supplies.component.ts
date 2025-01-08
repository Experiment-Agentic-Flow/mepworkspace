import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, OnInit, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgModel, ValidationErrors } from '@angular/forms';
import { Store } from '@ngrx/store';
import { TranslocoDirective } from '@ngneat/transloco';
import { Observable, takeUntil } from 'rxjs';

import { SupplyEntity, SupplyFacade, setNumberInParallel } from '@hcworkspace/electricaldomain/supply/data-access';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';

import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

defineCustomElements();

@Component({
  selector: 'mep-supply-parallel-supplies',
  templateUrl: './supply-parallel-supplies.component.html',
  styleUrls: ['./supply-parallel-supplies.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, TranslocoDirective],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class SupplyParallelSuppliesComponent implements OnInit {
  constructor(private supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>) {
    this.isSingleSupplyParallelMode = true;
    this.parallelMode = "";
    this.numberInParallel$ = supplyFacade.fetchedNumberInParallel$;
    this.numberInParallelOptions$ = supplyFacade.fetchedNumberInParallelOptions$;
    this.numberInParallel = 0;
  }

  //   @Input() numberInParallel: number | undefined;
  numberInParallel$: Observable<number | undefined>;

  //   @Input() numberInParallelOptions: NumberOptions | undefined;
  numberInParallelOptions$: Observable<NumberOptions | undefined>;

  numberInParallel: number | null;

  @Output() isValid = new EventEmitter();

  isSingleSupplyParallelMode: boolean;

  parallelMode: string;

  ngOnInit(): void {
    this.supplyFacade.fetchedNumberInParallel$
      .pipe(takeUntilDestroyed()).subscribe(noInPara => this.numberInParallel = noInPara ?? null);

    this.numberInParallelOptions$ = this.supplyFacade.fetchedNumberInParallelOptions$;
  }

  onAddParallelSupply(noSuppliesInPara: number | null, opts: NumberOptions): void {
    this.changeNoParallelSupplies(noSuppliesInPara, opts, 1);
  }

  onRemoveParallelSupply(noSuppliesInPara: number | null, opts: NumberOptions): void {
    this.changeNoParallelSupplies(noSuppliesInPara, opts, -1);
  }

  changeNoParallelSupplies(noSuppliesInPara: number | null, opts: NumberOptions, adjustment: number): void {
    let newNoSuppliesInPara: number = 0;

    if (noSuppliesInPara !== null){
      newNoSuppliesInPara = noSuppliesInPara + adjustment;

      if (!this.isNoInParallelValid(newNoSuppliesInPara, opts)) {
        return;
      }
    }

    this.numberInParallel = newNoSuppliesInPara;
    this.store.dispatch(setNumberInParallel({ numberInParallel: this.numberInParallel }));

    // todo: Add to facade:
    // this.supplyFacade.updateApplyEnable(isNoSuppliesInParaValid);
  }

  onNoSuppliesInParaEditing(noSuppliesInPara: number | null, opts: NumberOptions, noSuppliesInParaModel: NgModel): void {
 
    const isNoSuppliesInParaValid = (noSuppliesInPara !== null) && this.isNoInParallelValid(noSuppliesInPara, opts);
 
    if (!isNoSuppliesInParaValid) {
      this.setErrors(noSuppliesInPara, noSuppliesInParaModel);
    }
  
    // todo: Add to facade:
    // this.supplyFacade.updateApplyEnable(isNoSuppliesInParaValid);
  }

  onNoSuppliesInParaEditComplete(noSuppliesInPara: number | null, opts: NumberOptions, noSuppliesInParaModel: NgModel): void {
 
    const isNoSuppliesInParaValid = (noSuppliesInPara !== null) && this.isNoInParallelValid(noSuppliesInPara, opts);
 
    if (isNoSuppliesInParaValid) {
      // todo: Add to facade:
      this.store.dispatch(setNumberInParallel({ numberInParallel: noSuppliesInPara }));
    }
    else {
      this.setErrors(noSuppliesInPara, noSuppliesInParaModel);
    }
  
    // todo: Add to facade:
    // this.supplyFacade.updateApplyEnable(isNoSuppliesInParaValid);
  }

  private setErrors(noSuppliesInPara: number | null, noSuppliesInParaModel: NgModel): void {

    const updatedErrors: ValidationErrors = { ...(noSuppliesInParaModel.control.errors || {}) };
    
    // Mark the input control as not valid:
    updatedErrors['notValid'] = true;

    // Check that a number has been entered:
    if (noSuppliesInPara === null) {
      updatedErrors['required'] = true;
    }
    // Check that the number is an integer:
    else if (!Number.isInteger(noSuppliesInPara)) {
      updatedErrors['notInteger'] = true;
    }

    noSuppliesInParaModel.control.setErrors(updatedErrors);
  }

  isNoInParallelValid(noSuppliesInPara: number, opts: NumberOptions): boolean {
    if (noSuppliesInPara === 0) {
      return true;
    }
    return isNumberValid(noSuppliesInPara, opts);
  }
}
