import { CustomItemGridColumnDefinition } from './custom-item-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root'
})
export class CustomItemGridNaElectricalConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: CustomItemGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns()
    });
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.itemType,
      this.columnDefinitions.size,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.price,
      this.columnDefinitions.labor,
      this.columnDefinitions.priceLaborUnit,
      this.columnDefinitions.quantityIs
    ];
  }
}
