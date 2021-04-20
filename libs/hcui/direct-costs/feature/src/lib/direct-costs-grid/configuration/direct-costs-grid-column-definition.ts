import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class DirectCostsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  category = createColumnOptions({
    dataField: 'category',
    caption: this.translocoService.translate('directCosts.grid.category'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: false,
  });

  description = createColumnOptions({
    dataField: 'description',
    caption: this.translocoService.translate('directCosts.grid.description'),
    width: 300,
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: false,
  });

  status = createColumnOptions({
    dataField: 'status',
    caption: this.translocoService.translate('directCosts.grid.status'),
    width: 300,
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: false,
  });

  creationDate = createColumnOptions({
    dataField: 'creationDate',
    caption: this.translocoService.translate('directCosts.grid.creationDate'),
    width: 300,
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: false,
  });

  approvedDate = createColumnOptions({
    dataField: 'approvedDate',
    caption: this.translocoService.translate('directCosts.grid.approvedDate'),
    width: 300,
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: false,
  });

  total = createColumnOptions({
    dataField: 'total',
    alignment: 'right',
    headerCellTemplate: 'currencyHeaderCell',
    caption: this.translocoService.translate('directCosts.grid.total'),
    width: 300,
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: false,
  });
}
