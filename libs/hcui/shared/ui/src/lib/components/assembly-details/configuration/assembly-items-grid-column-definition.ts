import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class AssemblyItemsGridDefinition {
  constructor(private translocoService: TranslocoService) {}

  itemDescription = createColumnOptions({
    allowResizing: false,
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoff.addItem.assemblyItemDescription'),
    cssClass: 'read-only-cell',
    width: '60%',
  });

  quantity = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('quantity'),
    cssClass: 'read-only-cell',
    dataField: 'quantity',
    width: '20%',
  });

  total = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('total'),
    cssClass: 'read-only-cell',
    dataField: 'total',
    width: '10%',
  });
}
