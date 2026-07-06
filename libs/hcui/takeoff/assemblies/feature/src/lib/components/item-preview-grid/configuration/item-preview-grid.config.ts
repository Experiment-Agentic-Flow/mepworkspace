import { DestroyRef, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { ItemPreviewGridColumnDefinition } from './item-preview-grid-column-definition';

@Injectable()
export class ItemPreviewGridConfig {
  options: MEPGridOptions;
  private destroyRef = inject(DestroyRef);

  constructor(
    private columnDefinitions: ItemPreviewGridColumnDefinition,
    private hcuiEstimatesApi: HcuiEstimatesApi
  ) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      columnAutoWidth: false,
    });

    this.hcuiEstimatesApi.currencySymbol$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((currencySymbol) => {
      this.options.currencySymbol = currencySymbol;
    });
  }

  getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.colorIndicator,
      this.columnDefinitions.description,
      this.columnDefinitions.size,
      this.columnDefinitions.count,
      this.columnDefinitions.lengthAddition,
      this.columnDefinitions.parallelRuns,
      this.columnDefinitions.runsToFill,
      this.columnDefinitions.lengthMultiplier,
      this.columnDefinitions.wireAllowance,
      this.columnDefinitions.quantity,
      this.columnDefinitions.labor,
      this.columnDefinitions.price,
      this.columnDefinitions.howMany,
      this.columnDefinitions.howOften,
    ];
  }
}
