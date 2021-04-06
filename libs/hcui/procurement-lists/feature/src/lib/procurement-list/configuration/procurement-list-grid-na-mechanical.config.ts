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
export class ProcurementListGridNaMechanicalConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: ProcurementListGridColumnDefinition, private stateService: StateService) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.price,
      this.columnDefinitions.netPrice,
    ];
  }
}
