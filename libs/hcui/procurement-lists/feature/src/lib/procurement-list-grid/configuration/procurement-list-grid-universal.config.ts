import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { StateService } from '../../application-services/state.service';
import { ProcurementListGridColumnDefinition } from './procurement-list-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class ProcurementListGridUniversalConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: ProcurementListGridColumnDefinition, private stateService: StateService) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
    this.stateService.currencySymbol$.subscribe((symbol) => {
      this.options.currencySymbol = symbol;
    });
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.itemType,
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.remainingQuantity,
      this.columnDefinitions.pricePerUnit,
      this.columnDefinitions.estimatedPrice,
      this.columnDefinitions.price,
      this.columnDefinitions.discountMultiplier,
      this.columnDefinitions.netPrice,
      this.columnDefinitions.estimatedQuantity,
      this.columnDefinitions.procureQuantity,
      this.columnDefinitions.orderedQuantity,
      this.columnDefinitions.supplier,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.notes,
    ];
  }
}
