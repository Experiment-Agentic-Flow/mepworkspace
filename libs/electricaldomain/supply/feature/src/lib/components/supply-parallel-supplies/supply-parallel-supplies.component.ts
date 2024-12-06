import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SupplyEntity, SupplyFacade, setNumberInParallel } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoDirective } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';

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

  numberInParallel: number;

  @Output() isValid = new EventEmitter();

  isSingleSupplyParallelMode: boolean;

  parallelMode: string;

  ngOnInit(): void {
    this.numberInParallel$ = this.supplyFacade.fetchedNumberInParallel$;
    this.numberInParallelOptions$ = this.supplyFacade.fetchedNumberInParallelOptions$;
    this.numberInParallel$.pipe().subscribe(noInPara => this.numberInParallel = noInPara!);

  }

  onAddParallelSupply(): void {
    this.numberInParallel += 1;
    if (!this.isNoInParallelValid()) {
      this.numberInParallel = 20;
    }
    this.store.dispatch(setNumberInParallel({ numberInParallel: this.numberInParallel }));
  }

  onRemoveParallelSupply(): void {
    this.numberInParallel -= 1
    if (!this.isNoInParallelValid()) {
      this.numberInParallel = 0;
    }

    this.store.dispatch(setNumberInParallel({ numberInParallel: this.numberInParallel }));
  }

  onUpdateParallelSupply(): void {
    if (this.isNoInParallelValid()) {
      this.store.dispatch(setNumberInParallel({ numberInParallel: this.numberInParallel }));
    }
  }

  isNoInParallelValid(): boolean {
    return this.numberInParallel !== null && this.numberInParallel >= 0 && this.numberInParallel <= 20;
  }
}
