import { CustomItemGridColumnDefinition } from './custom-item-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { StateService } from '../../../application-services/state.service';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class CustomItemGridNaMechanicalConfig {
  get options(): MEPGridOptions {
    return createGridOptions({
      columns: this.getGridColumns(),
      currencySymbol: this.currencySymbol,
    });
  }

  private currencySymbol: string;

  constructor(
    private columnDefinitions: CustomItemGridColumnDefinition,
    private stateService: StateService
  ) {
    this.stateService.currencySymbol$.subscribe((symbol) => {
      this.currencySymbol = symbol;
    });
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.material,
      this.columnDefinitions.itemType,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.price,
      this.columnDefinitions.labor,
      this.columnDefinitions.priceUnit,
      this.columnDefinitions.laborUnit,
    ];
  }
}
