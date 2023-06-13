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
    this.options.onCellPrepared = (e) => this.onCellPrepared(e);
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

    onCellPrepared(e) {
    let element: any;
      let columnName = e.column.dataField;
      let cssClass = e.column.cssClass;
      let caption = e.column.caption;

    switch(columnName) {
      case 'acceptedPrice':
        element = e.cellElement.querySelector('div.dx-datagrid-summary-item.overall-total');
        this.setColumnId(element, columnName);
        break;

      case 'budget':
        element = e.cellElement.querySelector('div.dx-datagrid-summary-item.overall-total');
        this.setColumnId(element, columnName);
        break;
      }

      switch(cssClass) {
      case 'distributorColumn read-only-cell':
        element = e.cellElement.querySelector('div.dx-datagrid-summary-item.overall-total');
        this.setColumnId(element, caption);
        break;
    }
  }

  setColumnId(element: any, columnName: any) {
    if(element) {
      element.id = this.toCamelCase(columnName);
    }
  }

  toCamelCase(str: string) {
    const words = str.split(/[\s\-]+/);
    const capitalizedWords = words.map((word: string, index: number) =>  {
      return index === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    });       
     return capitalizedWords.join("");
  }


  private addDistributorsColumns(distributorsList: Distributor[], distributorColumnStartIndex: number) {
    distributorsList.sort((a, b) => a.name.localeCompare(b.name));

    let columnIndex = distributorColumnStartIndex;
    distributorsList.forEach((distributor) => {
      this.options.columns.splice(columnIndex, 0, this.distributorsColumnDefinition.distributor(distributor));
      columnIndex = columnIndex + 1;
    });
  }
}
