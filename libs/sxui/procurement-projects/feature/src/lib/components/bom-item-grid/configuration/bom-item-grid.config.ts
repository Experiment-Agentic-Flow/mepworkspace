import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { BomGridColumnDefinition } from './bom-item-grid-column-definition';

@Injectable()
export class BomItemGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: BomGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
  }

  getGridOptions = (): MEPGridOptions => this.options;
  
  private getGridColumns() {
    return [
      this.columnDefinitions.itemId,
      this.columnDefinitions.manufacturerName,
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
