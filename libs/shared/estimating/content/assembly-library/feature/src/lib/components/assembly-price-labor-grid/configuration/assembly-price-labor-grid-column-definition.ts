import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';

@Injectable({ providedIn: 'root' })
export class AssemblyPriceLaborGridColumnDefinition {
  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService
  ) {}
  price = createColumnOptions({
    alignment: 'right',
    dataField: 'price',
    caption:
      this.translocoService.translate('assemblies.assemblyDetails.assemblyUnitPrice') +
      ' (' +
      this.translocoLocaleService.getCurrencySymbol() +
      ')',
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
