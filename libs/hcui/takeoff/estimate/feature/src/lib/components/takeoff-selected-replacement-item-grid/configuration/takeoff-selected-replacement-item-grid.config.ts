import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffSelectedReplacementItemGridColumnDefinition } from './takeoff-selected-replacement-item-grid-column-definition';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/

@Injectable()
export class TakeoffSelectedReplacementItemGridConfig {
  options: MEPGridOptions;

  constructor(
    private columnDefinitions: TakeoffSelectedReplacementItemGridColumnDefinition,
    private  hcuiEstimatesApi: HcuiEstimatesApi
  ) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      editing: { allowUpdating: true },
    });
    this.hcuiEstimatesApi.currencySymbol$.subscribe((symbol) => {
      this.options.currencySymbol = symbol;
    });
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.itemIs,
      this.columnDefinitions.itemType,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.price,
      this.columnDefinitions.labor,
      this.columnDefinitions.priceUnit,
      this.columnDefinitions.laborUnit,
    ];
  }
}
