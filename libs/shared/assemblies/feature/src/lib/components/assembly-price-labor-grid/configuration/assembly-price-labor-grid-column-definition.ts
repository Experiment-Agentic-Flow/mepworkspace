import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({ providedIn: 'root' })
export class AssemblyPriceLaborGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}
  price = createColumnOptions({
    alignment: 'right',
    dataField: 'price',
    caption: this.translocoService.translate('assemblies.assemblyDetails.assemblyUnitPrice'),
    cssClass: 'read-only-cell',
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    cellTemplate: 'precisionTwoCell',
    width: '50%',
    minWidth: 250,
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'labor',
    caption: this.translocoService.translate('assemblies.assemblyDetails.assemblyUnitLabor'),
    cssClass: 'read-only-cell',
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    cellTemplate: 'precisionTwoCell',
    width: '50%',
  });
}
