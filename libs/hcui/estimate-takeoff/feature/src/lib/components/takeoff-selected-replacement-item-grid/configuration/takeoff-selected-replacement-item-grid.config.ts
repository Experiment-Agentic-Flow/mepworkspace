import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { StateService } from '../../../application-services/state.service';
import { TakeoffSelectedReplacementItemGridColumnDefinition } from './takeoff-selected-replacement-item-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/

@Injectable()
export class TakeoffSelectedReplacementItemGridConfig {
  options: MEPGridOptions;

  constructor(
    private columnDefinitions: TakeoffSelectedReplacementItemGridColumnDefinition,
    private stateService: StateService
  ) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      editing: { allowUpdating: true },
    });
    this.stateService.currencySymbol$.subscribe((symbol) => {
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
      this.columnDefinitions.pricePerUnit,
      this.columnDefinitions.priceUnit,
      this.columnDefinitions.laborUnit,
    ];
  }
}
