import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Injectable()
export class TakeoffPricingGridColumnDefinition {
  constructor(private translocoService: TranslocoService, private translocoLocaleService: TranslocoLocaleService) {}

  price = createColumnOptions({
    alignment: 'left',
    allowResizing: false,
    allowSorting: false,
    dataField: 'price',
    caption: 'Price',
    cellTemplate: 'precisionTwoCell',
    minWidth: 100,
    width: '33%'
  });

  priceQuantity = createColumnOptions({
    alignment: 'left',
    allowResizing: false,
    allowSorting: false,
    dataField: 'priceQuantity',
    cellTemplate: 'precisionTwoCell',
    caption: "Price Unit",
    minWidth: 100,
    width: '33%'
  });

  priceTotal = createColumnOptions({
    alignment: 'right',
    allowResizing: false,
    allowSorting: false,
    caption: "Total Price",
    cellTemplate: 'precisionTwoCell',
    dataField: 'priceTotal',
    minWidth: 100,
    width: '33%'
  });
}
