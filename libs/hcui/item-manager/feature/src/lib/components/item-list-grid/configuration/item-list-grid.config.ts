import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ItemListGridColumnDefinition } from './item-list-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class ItemListGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: ItemListGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
  }

  getGridOptions = (): MEPGridOptions => {
    return this.options;
  };

  private getGridColumns() {
    return [
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.description,
      this.columnDefinitions.sizeString,
      this.columnDefinitions.material,
      this.columnDefinitions.itemType,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.price,
      this.columnDefinitions.labor,
      this.columnDefinitions.pricePer,
      this.columnDefinitions.priceUnit,
      this.columnDefinitions.laborUnit,
      this.columnDefinitions.quantityIs,
    ];
  }
}
