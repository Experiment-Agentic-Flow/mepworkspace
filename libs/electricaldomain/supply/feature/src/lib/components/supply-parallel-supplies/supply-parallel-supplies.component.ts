import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, OnInit, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgModel, ValidationErrors } from '@angular/forms';
import { Store } from '@ngrx/store';
import { TranslocoDirective } from '@ngneat/transloco';
import { Observable } from 'rxjs';

import { SupplyEntity, SupplyFacade, setNumberInParallel } from '@hcworkspace/electricaldomain/supply/data-access';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';

import { isNumberValid, validateNumberModel } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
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
export class SupplyParallelSuppliesComponent {
  constructor(private supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>) {
    this.isSingleSupplyParallelMode = true;
    this.parallelMode = "";
    this.numberInParallel$ = supplyFacade.fetchedNumberInParallel$;
    this.numberInParallelOptions$ = supplyFacade.fetchedNumberInParallelOptions$;

    this.supplyFacade.fetchedNumberInParallel$
      .pipe(takeUntilDestroyed()).subscribe(noInPara => this.numberInParallel = noInPara ?? null);

    this.numberInParallelOptions$ = this.supplyFacade.fetchedNumberInParallelOptions$;
  }

  //   @Input() numberInParallel: number | undefined;
  numberInParallel$: Observable<number | undefined>;

  //   @Input() numberInParallelOptions: NumberOptions | undefined;
  numberInParallelOptions$: Observable<NumberOptions | undefined>;

  numberInParallel: number | null = null;

  @Output() isValid = new EventEmitter();

  isSingleSupplyParallelMode: boolean;

  parallelMode: string;

  validateNoSuppliesInParallelModel = validateNumberModel;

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
 
    // todo: Add to facade:
    // this.supplyFacade.updateApplyEnable(isNoSuppliesInParaValid);
  }

  onNoSuppliesInParaEditComplete(noSuppliesInPara: number | null, opts: NumberOptions, noSuppliesInParaModel: NgModel): void {
 
    const isNoSuppliesInParaValid = (noSuppliesInPara !== null) && this.isNoInParallelValid(noSuppliesInPara, opts);
 
    if (isNoSuppliesInParaValid) {
      // todo: Add to facade:
      this.store.dispatch(setNumberInParallel({ numberInParallel: noSuppliesInPara }));
    }
  
    // todo: Add to facade:
    // this.supplyFacade.updateApplyEnable(isNoSuppliesInParaValid);
  }

  isNoInParallelValid(noSuppliesInPara: number, opts: NumberOptions): boolean {
    if (noSuppliesInPara === 0) {
      return true;
    }
    return isNumberValid(noSuppliesInPara, opts);
  }
}
