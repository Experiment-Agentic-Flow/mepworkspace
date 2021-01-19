import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { map, take } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';
import { SummaryGridColumnDefinition } from './summary-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root'
})
export class SummaryGridNaElectricalConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: SummaryGridColumnDefinition, private stateService: StateService) {
    this.options = createGridOptions({
      columns: this.getGridColumns()
    });
    this.stateService.currencySymbol$.subscribe(symbol => {
      this.options.currencySymbol = symbol;
    });
    this.stateService.userId$.pipe(
      take(1),
      map(userId => `summary-grid-user-state-${userId}`)
    ).subscribe(gridStorageKey => this.options.stateStoring.storageKey = gridStorageKey);

  }

  private getGridColumns() {
    return [
      this.columnDefinitions.itemType,
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.vendor,
      this.columnDefinitions.quantity,
      this.columnDefinitions.price,
      this.columnDefinitions.discountMultiplier,
      this.columnDefinitions.netPrice,
      this.columnDefinitions.labor,
      this.columnDefinitions.pricePerUnit,
      this.columnDefinitions.totalPrice,
      this.columnDefinitions.totalLabor,

      // Hidden columns (required for grouping)
      this.columnDefinitions.drawingName,
      this.columnDefinitions.material,
      this.columnDefinitions.system
    ];
  }
}
