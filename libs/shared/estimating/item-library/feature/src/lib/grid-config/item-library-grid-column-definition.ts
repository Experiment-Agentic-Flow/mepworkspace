import { Injectable } from '@angular/core';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../transloco.scope';
@Injectable()
export class ItemLibraryGridColumnDefinition {
  private columns = [];

  constructor(private translocoService: TranslocoService) {
    this.setupColumns();
  }

  getColumns(): MEPColumnOptions[] {
    return this.columns;
  }

  private setupColumns() {
    this.columns = [
      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.catalogNumber`),
        dataField: 'itemProps.catalogNumber',
      }),

      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.description`),
        dataField: 'description',
        sortIndex: 0,
        sortOrder: 'desc',
        //validationRules: [{ type: 'required', message: 'required' }],
      }),

      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.size`),
        dataField: 'itemProps.size',
      }),

      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.material`),
        dataField: 'itemProps.material',
      }),

      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.itemType`),
        dataField: 'itemProps.itemType',
      }),

      createColumnOptions({
        allowEditing: true,
        dataField: 'itemProps.manufacturer',
        caption: this.translocoService.translate(`${featureScopeName}.columns.manufacturer`),
      }),

      createColumnOptions({
        alignment: 'right',
        allowEditing: true,
        caption: `${this.translocoService.translate(`${featureScopeName}.columns.price`)}`,
        dataField: 'itemProps.unitPrice',
        dataType: 'number',
        cellTemplate: 'precisionTwoCell',
        editorOptions: { format: '#0.00', step: 0, showClearButton: false },
      }),

      createColumnOptions({
        alignment: 'right',
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.priceQuantity`),
        dataField: 'itemProps.priceQuantity',
        dataType: 'number',
      }),

      createColumnOptions({
        alignment: 'right',
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.laborHours`),
        cellTemplate: 'precisionThreeCell',
        dataField: 'itemProps.laborHours',
        dataType: 'number',
        editorOptions: { format: '#0.000', step: 0, showClearButton: false },
      }),

      createColumnOptions({
        alignment: 'right',
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.laborQuantity`),
        dataField: 'itemProps.laborQuantity',
        dataType: 'number',
      }),

      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.measureType`),
        dataField: 'itemProps.measureType',
        lookup: {
          dataSource: [
            {
              key: 'count',
              text: this.translocoService.translate(`${featureScopeName}.columns.measureTypeLookup.count`),
            },
            {
              key: 'length',
              text: this.translocoService.translate(`${featureScopeName}.columns.measureTypeLookup.length`),
            },
          ],
          displayExpr: 'text',
          valueExpr: 'key',
        },
      }),
    ];
  }
}
