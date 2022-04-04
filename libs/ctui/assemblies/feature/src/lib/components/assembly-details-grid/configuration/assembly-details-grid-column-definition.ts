import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class AssemblyDetailsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  itemDescription = createColumnOptions({
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.itemDescription'),
    dataField: 'itemDescription',
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
    minWidth: 150,
    width: '40%',
  });

  size = createColumnOptions({
    dataField: 'size',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.size'),
    cssClass: 'read-only-cell',
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
  });

  base = createColumnOptions({
    dataField: 'base',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.base'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowSearch: false,
    allowFiltering: false,

  });

  qty = createColumnOptions({
    dataField: 'qty',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.qty'),
    cssClass: 'read-only-cell',
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,

  });

}
