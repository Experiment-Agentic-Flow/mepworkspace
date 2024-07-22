import { Injectable, OnDestroy } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TypicalItemsGridColumnDefinition } from './typical-items-grid-column-definition';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { Subject, takeUntil } from 'rxjs';

@Injectable()
export class TypicalItemsGridConfig implements OnDestroy {
  options: MEPGridOptions;
  private unsubscribe$ = new Subject<void>();
  constructor(
    private columnDefinitions: TypicalItemsGridColumnDefinition,
    private hcuiEstimatesApi: HcuiEstimatesApi
  ) {
    this.hcuiEstimatesApi.currencySymbol$.pipe(takeUntil(this.unsubscribe$)).subscribe((currencySymbol) => {
      this.options = createGridOptions({
        columns: this.getGridColumns(),
      });
      this.options.currencySymbol = currencySymbol;
    });
  }

  getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const columns = [
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.installationType,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.material,
      this.columnDefinitions.color,
      this.columnDefinitions.finish,
      ...this.columnDefinitions.workBreakdownExtendedColumns,
      this.columnDefinitions.drawing,
      this.columnDefinitions.quantityCountLength,
      this.columnDefinitions.price,
      this.columnDefinitions.discountMultiplier,
      this.columnDefinitions.netPrice,
      this.columnDefinitions.labor,
      this.columnDefinitions.priceUnit,
      this.columnDefinitions.laborUnit,
      this.columnDefinitions.totalPrice,
      this.columnDefinitions.totalLabor,
      this.columnDefinitions.origin,
      this.columnDefinitions.source,
    ];

    return columns;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
