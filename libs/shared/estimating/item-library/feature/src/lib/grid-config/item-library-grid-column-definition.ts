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
      dataField: 'itemProps.catalogNumber',
      caption: this.translocoService.translate(`${featureScopeName}.columns.catalogNumber`),
    }),

    createColumnOptions({
      dataField: 'description',
      caption: this.translocoService.translate(`${featureScopeName}.columns.description`),
    }),

    createColumnOptions({
      dataField: 'itemProps.size',
      caption: this.translocoService.translate(`${featureScopeName}.columns.size`),
    }),

    createColumnOptions({
      dataField: 'itemProps.material',
      caption: this.translocoService.translate(`${featureScopeName}.columns.material`),
    }),

    createColumnOptions({
      dataField: 'itemProps.itemType',
      caption: this.translocoService.translate(`${featureScopeName}.columns.itemType`),
    }),

    createColumnOptions({
      dataField: 'itemProps.manufacturerName',
      caption: this.translocoService.translate(`${featureScopeName}.columns.manufacturer`),
    }),

    createColumnOptions({
      dataField: 'itemProps.price',
      caption: this.translocoService.translate(`${featureScopeName}.columns.price`),
    }),

    createColumnOptions({
      dataField: 'itemProps.priceUnit',
      caption: this.translocoService.translate(`${featureScopeName}.columns.priceUnit`),
    }),

    createColumnOptions({
      dataField: 'itemProps.labor',
      caption: this.translocoService.translate(`${featureScopeName}.columns.labor`),
    }),

    createColumnOptions({
      dataField: 'itemProps.laborUnit',
      caption: this.translocoService.translate(`${featureScopeName}.columns.laborUnit`),
    }),

    createColumnOptions({
      dataField: 'itemProps.quantityIs',
      caption: this.translocoService.translate(`${featureScopeName}.columns.quantityIs`),
    }),
  ];

  constructor(private translocoService: TranslocoService) {
  }

  getColumns(): MEPColumnOptions[] {
    return this.columns;
  }
}
