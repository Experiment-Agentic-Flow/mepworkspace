import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { BomGridColumnDefinition } from './bom-grid-column-definition';

@Injectable()
export class BomGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: BomGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
  }

  getGridOptions = (): MEPGridOptions => {
    return this.options;
  };

  private getGridColumns() {
    return [
      this.columnDefinitions.itemId,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.commodity,
      this.columnDefinitions.sourcePrice,
      this.columnDefinitions.priceQuantity,
      this.columnDefinitions.supplier,
      this.columnDefinitions.supplierPrice,
      this.columnDefinitions.lastUpdated,
      this.columnDefinitions.requiredQuantity,
      this.columnDefinitions.orderedQuantity,
      this.columnDefinitions.outstandingQuantity,
      this.columnDefinitions.order,
    ];
  }
}
