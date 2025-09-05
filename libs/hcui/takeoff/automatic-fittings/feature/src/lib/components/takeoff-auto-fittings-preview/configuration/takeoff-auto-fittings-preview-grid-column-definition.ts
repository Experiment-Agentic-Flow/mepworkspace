import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class TakeoffAutoFittingsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  description = createColumnOptions({
    alignment: 'left',
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'itemDescription',
    caption: this.translocoService.translate('takeoffAutomaticFittings.automaticFittingsGrid.description'),
    minWidth: 70,
    width: '65%',
    id: 'takeoffAutoFittingsDescription',
  });

  size = createColumnOptions({
    alignment: 'right',
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'sizeString',
    caption: this.translocoService.translate('takeoffAutomaticFittings.automaticFittingsGrid.size'),
    width: '15%',
    id: 'takeoffAutoFittingsSize',
  });

  quantity = createColumnOptions({
    alignment: 'left',
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    caption: this.translocoService.translate('takeoffAutomaticFittings.automaticFittingsGrid.quantity'),
    dataField: 'quantity',
    width: '20%',
    id: 'takeoffAutoFittingsQuantity',
  });
}
