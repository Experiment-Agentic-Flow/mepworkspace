import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { createColumnOptions } from '@hcworkspace/hcui/shared/ui';

@Injectable({
  providedIn: 'root',
})
export class ProcurementListGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('procurementLists.grid.itemDescription'),
    width: 300,
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('procurementLists.grid.size'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true
  });

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('procurementLists.grid.catalogNumber'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true
  });

  supplier = createColumnOptions({
    dataField: 'supplier',
    caption: this.translocoService.translate('procurementLists.grid.supplier'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true
  });

  price = createColumnOptions({
    alignment: 'right',
    dataField: 'unitPrice',
    allowFiltering: true,
    caption: this.translocoService.translate('procurementLists.grid.price'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    cssClass: 'read-only-cell',
    allowSorting: false,
  });

  netPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'netPrice',
    caption: this.translocoService.translate('procurementLists.grid.netPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true,
  });

  }
