import { Injectable } from '@angular/core';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { PricingResultsGridColumnDefinition } from './pricing-results-grid-column-definition';
import { PricingResultsGridDistributorColumnDefinition } from './pricing-results-grid-distributor-column-definition';

@Injectable()
export class PricingResultsGridConfig {
  options: MEPGridOptions;
  private distributorColumnStartingIndex = 4;
  private distributorIndex = 1;
  private initialColumnNumber = 6;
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
    // distributorIndex will start with - distributors length because randering is done twice 
    // and its used for distributor total ids
    this.distributorIndex = this.distributorIndex - (this.options.columns.length - this.initialColumnNumber);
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

    switch (columnName) {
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
          this.setDistributorColumnId(element, `distributor${this.distributorIndex}`);
        break;
    }
  }

  setColumnId(element: any, columnName: any) {
    if (element)  {
      element.id = 'total' + columnName.charAt(0).toUpperCase() + columnName.slice(1);
    }
  }

  setDistributorColumnId(element: any, columnName: any) {
    if (element)  {
      element.id = 'total' + columnName.charAt(0).toUpperCase() + columnName.slice(1);
      this.distributorIndex = this.distributorIndex  +  1;
    }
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
