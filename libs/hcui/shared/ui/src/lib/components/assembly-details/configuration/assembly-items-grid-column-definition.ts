import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { createColumnOptions } from '../../mep-grid/options/column-options';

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
    cellTemplate: 'precisionOneCell',
    width: '20%',
  });
}
