import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { map, take } from 'rxjs/operators';
import { StateService } from '@hcworkspace/sxui/procurement-projects/feature';
import { PriceRequestListGridColumnDefinition } from "./price-request-list-grid-column-definition";

@Injectable()
export class PriceRequestListGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: PriceRequestListGridColumnDefinition, private stateService: StateService) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });

    this.stateService.userId$
      .pipe(
        take(1),
        map((userId) => `price-request-list-state-${userId}`)
      )
      .subscribe((gridStorageKey) => (this.options.stateStoring.storageKey = gridStorageKey));
  }

  getGridOptions = (): MEPGridOptions => this.options;

  private getGridColumns() {
    return [
      this.columnDefinitions.job,
      this.columnDefinitions.distributorPrice,
    ];
  }
}
