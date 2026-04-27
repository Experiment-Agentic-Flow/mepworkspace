import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class AssemblyTotalPricingAndLaborGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  laborTotal = createColumnOptions({
    alignment: 'right',
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    caption: `${this.translocoService.translate(
      'assembliesTakeoffFeature.assemblyTotalPricingAndLabor.totalLabor'
    )} (${this.translocoService.translate('assembliesTakeoffFeature.assemblyTotalPricingAndLabor.hrs')})`,
    cellTemplate: 'precisionThreeCell',
    dataField: 'laborTotal',
    minWidth: 100,
    width: '50%',
  });

  priceTotal = createColumnOptions({
    alignment: 'right',
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    caption: `${this.translocoService.translate('assembliesTakeoffFeature.assemblyTotalPricingAndLabor.totalPrice')}`,
    cellTemplate: 'precisionTwoCell',
    dataField: 'priceTotal',
    minWidth: 100,
    width: '50%',
  });
}
