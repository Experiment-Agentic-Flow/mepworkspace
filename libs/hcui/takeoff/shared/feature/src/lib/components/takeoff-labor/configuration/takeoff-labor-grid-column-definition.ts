import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Injectable()
export class TakeoffLaborGridColumnDefinition {
  constructor(private translocoService: TranslocoService, private translocoLocaleService: TranslocoLocaleService) {}

  labor = createColumnOptions({
    alignment: 'right',
    allowResizing: false,
    allowSorting: false,
    dataField: 'price',
    caption: `${this.translocoService.translate('sharedTakeoffFeature.takeoffLabor.labor')} (${this.translocoService.translate('sharedTakeoffFeature.takeoffLabor.hrs')})`,
    cellTemplate: 'precisionTwoCell',
    minWidth: 100,
    width: '33%'
  });

  laborUnit = createColumnOptions({
    alignment: 'right',
    allowResizing: false,
    allowSorting: false,
    dataField: 'priceQuantity',
    cellTemplate: 'defaultCell',
    caption: this.translocoService.translate('sharedTakeoffFeature.takeoffLabor.laborUnit'),
    minWidth: 100,
    width: '33%'
  });

  totalLabor = createColumnOptions({
    alignment: 'right',
    allowResizing: false,
    allowSorting: false,
    caption: `${this.translocoService.translate('sharedTakeoffFeature.takeoffLabor.totalLabor')} (${this.translocoService.translate('sharedTakeoffFeature.takeoffLabor.hrs')})`,
    cellTemplate: 'precisionTwoCell',
    dataField: 'priceTotal',
    minWidth: 100,
    width: '33%'
  });
}
