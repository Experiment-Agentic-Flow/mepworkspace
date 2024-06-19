import { Injectable } from '@angular/core';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../transloco.scope';

@Injectable()
export class TrimbleContentExplorerGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  getColumns(): MEPColumnOptions[] {
    const columns = [
      createColumnOptions({
        caption: this.translocoService.translate(
          `${featureScopeName}.trimbleContentExplorer.gridColumns.discountMultiplier`
        ),
        dataField: 'discountMultiplier',
        alignment: 'right',
        cellTemplate: 'precisionThreeCell',
        allowEditing: true,
        dataType: 'number',
        calculateCellValue: (rowData) => this.calculateDiscountMultiplier(rowData),
      }),
      createColumnOptions({
        caption: this.translocoService.translate(`${featureScopeName}.trimbleContentExplorer.gridColumns.netPrice`),
        dataField: 'netPrice',
        alignment: 'right',
        cellTemplate: 'precisionTwoCell',
        allowEditing: true,
        dataType: 'number',
        calculateCellValue: (rowData) => this.calculateNetPrice(rowData),
      }),
      createColumnOptions({
        caption: this.translocoService.translate(`${featureScopeName}.trimbleContentExplorer.gridColumns.customLabor`),
        dataField: 'customLabor',
        cellTemplate: 'precisionTwoCell',
        alignment: 'right',
        allowEditing: true,
        calculateCellValue: (rowData) => rowData.laborHours,
      }),
      createColumnOptions({
        caption: this.translocoService.translate(`${featureScopeName}.trimbleContentExplorer.gridColumns.laborUnit`),
        dataField: 'laborUnit',
        alignment: 'right',
        cellTemplate: 'precisionThreeCell',
      }),
    ];

    return columns;
  }

  private calculateNetPrice(rowData): number {
    return rowData.unitPrice * this.calculateDiscountMultiplier(rowData);
  }

  private calculateDiscountMultiplier(rowData): number {
    return rowData.discountMultiplier ? rowData.discountMultiplier : 1;
  }
}
