import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class AssemblyItemsGridDefinition {
  constructor(private translocoService: TranslocoService) {}

  itemDescription = createColumnOptions({
    alignment: 'left',
    allowResizing: false,
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoff.addItem.assemblyItemDescription'),
    cssClass: 'read-only-cell',
    width: '60%',
  });

  quantity = createColumnOptions({
    alignment: 'right',
    allowResizing: false,
    caption: this.translocoService.translate('quantity'),
    cssClass: 'read-only-cell',
    dataField: 'quantity',
    cellTemplate: 'precisionTwoCell',
    width: '20%',
  });

  total = createColumnOptions({
    alignment: 'right',
    allowResizing: false,
    caption: this.translocoService.translate('total'),
    cssClass: 'read-only-cell',
    dataField: 'total',
    width: '10%',
  });
}
