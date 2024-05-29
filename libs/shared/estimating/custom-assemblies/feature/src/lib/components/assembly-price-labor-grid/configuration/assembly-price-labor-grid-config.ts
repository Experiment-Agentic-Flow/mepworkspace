import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssemblyPriceLaborGridColumnDefinition } from './assembly-price-labor-grid-column-definition';

@Injectable({ providedIn: 'root' })
export class AssemblyPriceLaborGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: AssemblyPriceLaborGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
  }

  getGridOptions(): MEPGridOptions {
    return this.options;
  }

  private getGridColumns() {
    return [this.columnDefinitions.price, this.columnDefinitions.labor];
  }
}
