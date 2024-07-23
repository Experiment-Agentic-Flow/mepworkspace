import { Injectable } from '@angular/core';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../transloco.scope';

@Injectable()
export class TrimbleContentExplorerGridColumnDefinition {
  constructor(private translocoService: TranslocoService) { }

  discountMultiplier = createColumnOptions({
    caption: this.translocoService.translate(
      `${featureScopeName}.trimbleContentExplorer.gridColumns.discountMultiplier`
    ),
    dataField: 'discountMultiplier',
    alignment: 'right',
    cellTemplate: 'precisionThreeCell',
    allowEditing: true,
    dataType: 'number',
    calculateCellValue: (rowData) => this.calculateDiscountMultiplier(rowData),
  });

  netPrice = createColumnOptions({
    caption: this.translocoService.translate(`${featureScopeName}.trimbleContentExplorer.gridColumns.netPrice`),
    dataField: 'netPrice',
    alignment: 'right',
    cellTemplate: 'precisionTwoCell',
    headerCellTemplate: 'currencyHeaderCell',
    allowEditing: true,
    dataType: 'number',
    calculateCellValue: (rowData) => this.calculateNetPrice(rowData),
  });

  customLabor = createColumnOptions({
    caption: this.translocoService.translate(`${featureScopeName}.trimbleContentExplorer.gridColumns.customLabor`),
    dataField: 'customLabor',
    alignment: 'right',
    cellTemplate: 'precisionThreeCell',    
    allowEditing: true,
    dataType: 'number',
    calculateCellValue: (rowData) => this.calculateLabor(rowData),
  });

  laborUnit = createColumnOptions({
    caption: this.translocoService.translate(`${featureScopeName}.trimbleContentExplorer.gridColumns.laborUnit`),
    dataField: 'laborUnit',
    alignment: 'right',
    cellTemplate: 'precisionThreeCell',
  });

  getColumns(): MEPColumnOptions[] {
    const columns = [this.discountMultiplier, this.netPrice, this.customLabor, this.laborUnit];

    return columns;
  }

  private calculateNetPrice(rowData): number {
    return rowData.netPrice ? rowData.netPrice : rowData.unitPrice;
  }

  private calculateDiscountMultiplier(rowData): number {
    return rowData.discountMultiplier ? rowData.discountMultiplier : 1;
  }

  private calculateLabor(rowData): number {
    return rowData.customLabor ? rowData.customLabor : rowData.laborHours
  }
}
