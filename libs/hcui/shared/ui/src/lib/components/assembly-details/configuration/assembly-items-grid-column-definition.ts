import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { createColumnOptions } from '../../mep-grid/options/column-options';

@Injectable({
  providedIn: 'root',
})
export class AssemblyItemsGridDefinition {
  constructor(private translocoService: TranslocoService) { }

  itemDescription = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoff.addItem.assemblyItemDescription'),
    width: '40%',
  });

  sizeString = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoff.addItem.size'),
    width: '20%',
  });

  quantity = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    caption: this.translocoService.translate('quantity'),
    dataField: 'quantity',
    cellTemplate: 'precisionTwoCell',
    width: '20%',
  });

  total = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    caption: this.translocoService.translate('total'),
    cellTemplate: 'precisionOneCell',
    dataField: 'total',
    width: '20%',
  });
}
