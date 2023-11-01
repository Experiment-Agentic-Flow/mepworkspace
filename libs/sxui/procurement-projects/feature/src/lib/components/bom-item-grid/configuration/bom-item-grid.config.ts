import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { map, take } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';
import { BomGridColumnDefinition } from './bom-item-grid-column-definition';

@Injectable()
export class BomItemGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: BomGridColumnDefinition, private stateService: StateService) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });

    this.stateService.userId$
      .pipe(
        take(1),
        map((userId) => `bom-item-grid-state-${userId}`)
      )
      .subscribe((gridStorageKey) => (this.options.stateStoring.storageKey = gridStorageKey));
  }

  getGridOptions = (): MEPGridOptions => this.options;

  private getGridColumns() {
    return [
      this.columnDefinitions.componentId,
      this.columnDefinitions.manufacturerName,
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.description,
      this.columnDefinitions.commodity,
      this.columnDefinitions.costCode,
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
