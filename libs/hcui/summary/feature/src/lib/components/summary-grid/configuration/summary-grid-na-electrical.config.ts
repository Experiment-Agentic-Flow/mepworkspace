import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { map, take } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';
import { SummaryGridColumnDefinition } from './summary-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable()
export class SummaryGridNaElectricalConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: SummaryGridColumnDefinition, private stateService: StateService) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
    this.stateService.currencySymbol$.pipe(take(1)).subscribe((symbol) => {
      this.options.currencySymbol = symbol;
    });
    this.stateService.userId$
      .pipe(
        take(1),
        map((userId) => `summary-grid-user-state-${userId}`)
      )
      .subscribe((gridStorageKey) => (this.options.stateStoring.storageKey = gridStorageKey));
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.itemId,
      this.columnDefinitions.itemType,
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.drawing,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.sizeString,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.supplier,
      this.columnDefinitions.quotes,
      this.columnDefinitions.quantity,
      this.columnDefinitions.unitPrice,
      this.columnDefinitions.discountMultiplier,
      this.columnDefinitions.netPrice,
      this.columnDefinitions.labor,
      this.columnDefinitions.priceLaborUnit,
      this.columnDefinitions.priceUnit,
      this.columnDefinitions.laborUnit,
      this.columnDefinitions.priceTotal,
      this.columnDefinitions.laborTotal,
      ...this.columnDefinitions.workBreakdownExtendedColumns,
    ];
  }
}
