import { Injectable } from '@angular/core';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { PricingResultsGridColumnDefinition } from './pricing-results-grid-column-definition';
import { PricingResultsGridDistributorColumnDefinition } from './pricing-results-grid-distributor-column-definition';

@Injectable()
export class PricingResultsGridConfig {
  options: MEPGridOptions;
  private distributorColumnStartingIndex = 4;
  constructor(
    private columnDefinitions: PricingResultsGridColumnDefinition,
    private distributorsColumnDefinition: PricingResultsGridDistributorColumnDefinition
  ) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
  }

  getGridOptions = (distributorsList: Distributor[]): MEPGridOptions => {
    this.addDistributorsColumns(distributorsList, this.distributorColumnStartingIndex);
    return this.options;
  };

  private getGridColumns() {
    return [
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.priceQuantity,
      this.columnDefinitions.quantity,
      this.columnDefinitions.acceptedPrice,
      this.columnDefinitions.budget,
    ];
  }

  private addDistributorsColumns(distributorsList: Distributor[], distributorColumnStartIndex: number) {
    distributorsList.sort((a, b) => a.name.localeCompare(b.name));

    let columnIndex = distributorColumnStartIndex;
    distributorsList.forEach((distributor) => {
      this.options.columns.splice(columnIndex, 0, this.distributorsColumnDefinition.distributor(distributor));

      let stockColumnIndex = columnIndex + 1;
      this.options.columns.splice(stockColumnIndex, 0, this.distributorsColumnDefinition.distributorStock(distributor));

      columnIndex = stockColumnIndex + 1;
    });
  }
}
