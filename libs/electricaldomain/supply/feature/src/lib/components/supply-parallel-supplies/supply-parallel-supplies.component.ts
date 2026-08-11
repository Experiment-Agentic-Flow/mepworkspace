import { CommonModule } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  EventEmitter,
  OnInit,
  Output,
  Signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgModel, ValidationErrors } from '@angular/forms';
import { Store } from '@ngrx/store';
import { TranslocoDirective } from '@jsverse/transloco';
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
  imports: [CommonModule, FormsModule, TranslocoDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SupplyParallelSuppliesComponent {
  static validationGroup = 'ParallelSupplies';

  readonly noParallelSuppliesInputName: string = 'noParallelSupplies';

  noParallelSuppliesOptions$: Observable<NumberOptions | undefined>;

  noParallelSupplies: number | null = null;

  isSingleSupplyParallelMode: boolean;

  parallelMode: string;

  isInputEnabledSignal: Signal<boolean>;

  constructor(
    private supplyFacade: SupplyFacade,
    private readonly store: Store<SupplyEntity>
  ) {
    this.isSingleSupplyParallelMode = true;
    this.parallelMode = '';

    this.noParallelSuppliesOptions$ = this.supplyFacade.fetchedNumberInParallelOptions$;

    this.supplyFacade.fetchedNumberInParallel$
      .pipe(takeUntilDestroyed())
      .subscribe((noParallelSupplies) => (this.noParallelSupplies = noParallelSupplies ?? null));

    this.supplyFacade.updateConnectionAndVoltageValidationErrors(
      true,
      SupplyParallelSuppliesComponent.validationGroup,
      this.noParallelSuppliesInputName
    );

    this.isInputEnabledSignal = supplyFacade.inputEnabledSignal;
  }

  validateNoSuppliesInParallelModel = validateNumberModel;

  onAddParallelSupply(noParallelSupplies: number | null, opts: NumberOptions): void {
    this.changeNoParallelSupplies(noParallelSupplies, opts, 1);
  }

  onRemoveParallelSupply(noParallelSupplies: number | null, opts: NumberOptions): void {
    this.changeNoParallelSupplies(noParallelSupplies, opts, -1);
  }

  changeNoParallelSupplies(noParallelSupplies: number | null, opts: NumberOptions, adjustment: number): void {
    if (noParallelSupplies === null) {
      this.supplyFacade.updateConnectionAndVoltageValidationErrors(
        false,
        SupplyParallelSuppliesComponent.validationGroup,
        this.noParallelSuppliesInputName
      );

      this.noParallelSupplies = null;

      return;
    }

    let newNoParallelSupplies = noParallelSupplies + adjustment;

    const isValid = this.isNoParallelSuppliesValid(newNoParallelSupplies, opts);

    this.supplyFacade.updateConnectionAndVoltageValidationErrors(
      isValid,
      SupplyParallelSuppliesComponent.validationGroup,
      this.noParallelSuppliesInputName
    );

    this.noParallelSupplies = newNoParallelSupplies;

    if (!isValid) {
      return;
    }

    this.supplyFacade.updateNoParallelSupplies(this.noParallelSupplies!);
  }

  onNoParallelSuppliesEditing(model: NgModel, opts: NumberOptions): void {
    const isValid = this.isNoParallelSuppliesValid(model.value, opts);

    this.supplyFacade.updateConnectionAndVoltageValidationErrors(
      isValid,
      SupplyParallelSuppliesComponent.validationGroup,
      model.name
    );
  }

  onNoParallelSuppliesEditComplete(noParallelSupplies: number | null, opts: NumberOptions): void {
    const isValid = this.isNoParallelSuppliesValid(noParallelSupplies, opts);

    if (isValid) {
      this.supplyFacade.updateNoParallelSupplies(noParallelSupplies!);
    }
  }

  isNoParallelSuppliesValid(noParallelSupplies: number | null, opts: NumberOptions): boolean {
    if (noParallelSupplies === 0) {
      return true;
    }
    return isNumberValid(noParallelSupplies, opts);
  }
}
