import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { StateService } from '../../application-services/state.service';
import { DirectCostsGridColumnDefinition } from './direct-costs-grid-column-definition';

@Injectable({
  providedIn: 'root',
})
export class DirectCostsGridConfig {
  options: MEPGridOptions;
  constructor(private columnDefinitions: DirectCostsGridColumnDefinition, private stateService: StateService) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });

    this.stateService.currencySymbol$.subscribe((symbol) => {
      this.options.currencySymbol = symbol;
    });
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.category,
      this.columnDefinitions.description,
      this.columnDefinitions.status,
      this.columnDefinitions.creationDate,
      this.columnDefinitions.approvedDate,
      this.columnDefinitions.total,
    ];
  }
}
