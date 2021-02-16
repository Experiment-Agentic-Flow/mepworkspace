import { Injectable } from '@angular/core';
import {
  DiscountMultiplierCellTemplateComponent,
  PriceLaborUnitCellTemplateComponent,
  WorkBreakdownCellTemplateComponent
} from '@hcworkspace/hcui/estimate-takeoff/ui';
import { createColumnOptions, createRangeRule } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class TakeoffAuditTrailGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('estimateTakeoff.grid.catalogueNumber'),
    cssClass: 'read-only-cell',
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoff.grid.itemDescription'),
    width: 300,
    cssClass: 'read-only-cell',
  });

  workBreakdown = createColumnOptions({
    dataField: 'wbsTags',
    caption: this.translocoService.translate('estimateTakeoff.grid.workBreakdown'),
    customCellTemplate: {
      templateName: 'workBreakdownTemplate',
      component: WorkBreakdownCellTemplateComponent
    },
    allowEditing: false
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoff.grid.size'),
    cssClass: 'read-only-cell',
  });

  quantity = createColumnOptions({
    alignment: 'right',
    dataField: 'quantity',
    caption: this.translocoService.translate('estimateTakeoff.grid.quantity'),
    cellTemplate: 'precisionTwoCell',
    allowEditing: true,
    editorOptions: { format: '#0.00', step: 0 },
    validationRules: [
      createRangeRule({
        max: 99999.0,
        min: 0.0,
        message: this.translocoService.translate('estimateTakeoff.quantityMessage'),
      }),
    ],
  });

  price = createColumnOptions({
    alignment: 'right',
    dataField: 'unitPrice',
    caption: this.translocoService.translate('estimateTakeoff.grid.price'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    cssClass: 'read-only-cell',
  });

  discountMultiplier = createColumnOptions({
    alignment: 'right',
    dataField: 'discountMultiplier',
    caption: this.translocoService.translate('estimateTakeoff.grid.discountMultiplier'),
    customCellTemplate: {
      templateName: 'discountMultiplierTemplate',
      component: DiscountMultiplierCellTemplateComponent,
    },
    allowEditing: true,
    editorOptions: { format: '#0.000', step: 0 },
    validationRules: [
      createRangeRule({
        min: 0.0,
        message: this.translocoService.translate('estimateTakeoff.discountMultiplierGreater'),
      }),
    ],
  });

  netPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'netPrice',
    caption: this.translocoService.translate('estimateTakeoff.grid.netPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    cssClass: 'read-only-cell',
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'labor',
    caption: `${this.translocoService.translate('estimateTakeoff.grid.labor')} (${this.translocoService.translate(
      'estimateTakeoff.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
    cssClass: 'read-only-cell',
  });

  pricePerUnit = createColumnOptions({
    dataField: 'priceLaborUnitDisplayValue',
    caption: this.translocoService.translate('estimateTakeoff.grid.priceLaborUnit'),
    customCellTemplate: { templateName: 'priceLaborUnitTemplate', component: PriceLaborUnitCellTemplateComponent },
    cssClass: 'read-only-cell',
  });

  totalPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'priceTotal',
    caption: this.translocoService.translate('estimateTakeoff.grid.totalPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    summaryDecimalPlaces: 2,
    cssClass: 'read-only-cell',
  });

  totalLabor = createColumnOptions({
    alignment: 'right',
    dataField: 'laborTotal',
    caption: `${this.translocoService.translate('estimateTakeoff.grid.totalLabor')} (${this.translocoService.translate(
      'estimateTakeoff.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
    summaryDecimalPlaces: 3,
    cssClass: 'read-only-cell',
  });
}
