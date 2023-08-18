import { Injectable } from '@angular/core';
import { createColumnOptions, createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Injectable()
export class TakeoffPricingGridColumnDefinition {
  constructor(private translocoService: TranslocoService, private translocoLocaleService: TranslocoLocaleService) {}

  price = createColumnOptions({
    alignment: 'right',
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'price',
    caption: 'Price',
    cellTemplate: 'precisionTwoCell',
    validationRules: [
      createRangeRule({
        min: 0.0,
        max: 99999.0,
        message: this.translocoService.translate('coreTakeoffFeature.takeoffPricing.priceValidationRangeMessage'),
      }),
    ],
    minWidth: 100,
    width: '33%',
    editorOptions: {
      format: '#,##0.##',
    },
    id: 'tbTakeoffPrice',
  });

  priceQuantity = createColumnOptions({
    alignment: 'right',
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'priceQuantity',
    cellTemplate: 'defaultCell',
    validationRules: [
      createRangeRule({
        min: 0.001,
        message: this.translocoService.translate(
          'coreTakeoffFeature.takeoffPricing.priceLaborValidationRangeMessage'
        ),
      }),
    ],
    caption: 'Price Unit',
    minWidth: 100,
    width: '33%',
    editorOptions: {
      format: '#,##0.###',
    },
    id: 'tbTakeoffPriceUnit',
  });

  priceTotal = createColumnOptions({
    alignment: 'right',
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    caption: 'Total Price',
    cellTemplate: 'precisionTwoCell',
    dataField: 'priceTotal',
    minWidth: 100,
    width: '33%',
  });
}
