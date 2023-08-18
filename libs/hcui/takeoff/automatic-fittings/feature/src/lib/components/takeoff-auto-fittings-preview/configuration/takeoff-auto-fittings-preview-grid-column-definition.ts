import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class TakeoffAutoFittingsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  description = createColumnOptions({
    alignment: 'left',
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'description',
    caption: this.translocoService.translate('takeoffAutomaticFittings.automaticFittingsGrid.description'),
    minWidth: 178,
    id: 'takeoffAutoFittingsDescription',
  });

  size = createColumnOptions({
    alignment: 'right',
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'size',
    caption: this.translocoService.translate('takeoffAutomaticFittings.automaticFittingsGrid.size'),
    width: '80px',
    id: 'takeoffAutoFittingsSize',
  });

  quantity = createColumnOptions({
    alignment: 'left',
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    caption: this.translocoService.translate('takeoffAutomaticFittings.automaticFittingsGrid.quantity'),
    dataField: 'quantity',
    width: '65px',
    id: 'takeoffAutoFittingsQuantity',
  });
}
