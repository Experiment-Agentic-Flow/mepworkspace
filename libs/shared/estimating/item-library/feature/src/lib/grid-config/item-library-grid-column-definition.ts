import { Injectable } from '@angular/core';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../transloco.scope';

@Injectable({
  providedIn: 'root',
})
export class ItemLibraryGridColumnDefinition {
  private columns = [
    createColumnOptions({
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.catalogNumber`),
      dataField: 'itemProps.catalogNumber',
    }),

    createColumnOptions({
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.description`),
      dataField: 'description',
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
      caption: this.translocoService.translate(`${featureScopeName}.columns.price`),
      dataField: 'itemProps.price',
      dataType: 'number',
      editorOptions: { format: '#0.00', step: 0, showClearButton: false },
      format: { type: "fixedPoint", precision: 2 },
      headerCellTemplate: 'currencyHeaderCell', // TODO: inject currency symbol as part of config, can't set here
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
      dataField: 'itemProps.laborHours',
      dataType: 'number',
      editorOptions: { format: '#0.000', step: 0, showClearButton: false },
      format: { type: "fixedPoint", precision: 3 },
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

  constructor(private translocoService: TranslocoService) {
  }

  getColumns(): MEPColumnOptions[] {
    return this.columns;
  }
}
