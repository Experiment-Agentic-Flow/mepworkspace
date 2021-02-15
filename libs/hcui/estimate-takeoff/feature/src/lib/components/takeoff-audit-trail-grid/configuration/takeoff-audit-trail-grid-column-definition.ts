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
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoff.grid.itemDescription'),
    width: 300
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
    dataField: 'sizes',
    caption: this.translocoService.translate('estimateTakeoff.grid.size'),
  });

  quantity = createColumnOptions({
    alignment: 'right',
    dataField: 'quantity',
    caption: this.translocoService.translate('estimateTakeoff.grid.quantity'),
    cellTemplate: 'precisionTwoCell',
  });

  price = createColumnOptions({
    alignment: 'right',
    dataField: 'unitPrice',
    caption: this.translocoService.translate('estimateTakeoff.grid.price'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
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
    allowEditing: true,
    editorOptions: { format: '#0.00', step: 0 },
    validationRules: [
      createRangeRule({
        max: 99999.0,
        min: 0.0,
        message: this.translocoService.translate('estimateTakeoff.netPrice'),
      }),
    ],
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'labor',
    caption: `${this.translocoService.translate('estimateTakeoff.grid.labor')} (${this.translocoService.translate(
      'estimateTakeoff.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
    allowEditing: true,
    editorOptions: { format: '#0.000', step: 0 },
    validationRules: [
      createRangeRule({
        min: 0.0,
        message: this.translocoService.translate('estimateTakeoff.laborGreater'),
      }),
    ],
  });

  pricePerUnit = createColumnOptions({
    dataField: 'priceLaborUnitDisplayValue',
    caption: this.translocoService.translate('estimateTakeoff.grid.priceLaborUnit'),
    customCellTemplate: { templateName: 'priceLaborUnitTemplate', component: PriceLaborUnitCellTemplateComponent },
  });

  totalPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'priceTotal',
    caption: this.translocoService.translate('estimateTakeoff.grid.totalPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    summaryDecimalPlaces: 2,
  });

  totalLabor = createColumnOptions({
    alignment: 'right',
    dataField: 'laborTotal',
    caption: `${this.translocoService.translate('estimateTakeoff.grid.totalLabor')} (${this.translocoService.translate(
      'estimateTakeoff.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
    summaryDecimalPlaces: 3,
  });
}
