import { Injectable } from '@angular/core';
import { SummaryDiscountMultiplierCellTemplateComponent } from '../templates/summary-discount-multiplier-cell-template.component';
import { SummaryPricePerUnitCellTemplateComponent } from '../templates/summary-price-per-unit-cell-template.component';
import { createColumnOptions, createRangeRule } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class SummaryGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  itemType = createColumnOptions({
    dataField: 'itemType',
    caption: this.translocoService.translate('summary.grid.itemType'),
    sortIndex: 0,
    sortOrder: 'asc',
    allowGrouping: true
  });

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('summary.grid.catalogueNumber'),
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('summary.grid.itemDescription'),
    width: 300,
    sortIndex: 1,
    sortOrder: 'asc',
  });

  sizeString = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('summary.grid.size'),
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('summary.grid.manufacturer'),
    allowGrouping: true
  });

  vendor = createColumnOptions({
    dataField: 'vendor',
    caption: this.translocoService.translate('summary.grid.vendor'),
    allowEditing: true,
  });

  quantity = createColumnOptions({
    alignment: 'right',
    dataField: 'quantity',
    caption: this.translocoService.translate('summary.grid.quantity'),
    cellTemplate: 'precisionTwoCell',
  });

  unitPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'unitPrice',
    caption: this.translocoService.translate('summary.grid.price'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
  });

  discountMultiplier = createColumnOptions({
    alignment: 'right',
    dataField: 'discountMultiplier',
    caption: this.translocoService.translate('summary.grid.discountMultiplier'),
    customCellTemplate: {
      templateName: 'summaryDiscountMultiplierTemplate',
      component: SummaryDiscountMultiplierCellTemplateComponent,
    },
    allowEditing: true,
    editorOptions: { format: '#0.000', step: 0 },
    validationRules: [
      createRangeRule({
        min: 0.0,
        message: this.translocoService.translate('summary.discountMultiplierGreater'),
      }),
    ],
  });

  netPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'netPrice',
    caption: this.translocoService.translate('summary.grid.netPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowEditing: true,
    editorOptions: { format: '#0.00', step: 0 },
    validationRules: [
      createRangeRule({
        max: 99999.0,
        min: 0.0,
        message: this.translocoService.translate('summary.netPrice'),
      }),
    ],
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'labor',
    caption: `${this.translocoService.translate('summary.grid.labor')} (${this.translocoService.translate(
      'summary.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
    allowEditing: true,
    editorOptions: { format: '#0.000', step: 0 },
    validationRules: [
      createRangeRule({
        min: 0.0,
        message: this.translocoService.translate('summary.laborGreater'),
      }),
    ],
  });

  priceLaborUnit = createColumnOptions({
    alignment: 'right',
    dataField: 'priceLaborUnitDisplayValue',
    caption: this.translocoService.translate('summary.grid.pricePer'),
    customCellTemplate: {
      templateName: 'summaryPricePerUnitTemplate',
      component: SummaryPricePerUnitCellTemplateComponent,
    },
  });

  priceTotal = createColumnOptions({
    alignment: 'right',
    dataField: 'priceTotal',
    caption: this.translocoService.translate('summary.grid.totalPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    summaryDecimalPlaces: 2,
  });

  laborTotal = createColumnOptions({
    alignment: 'right',
    dataField: 'laborTotal',
    caption: `${this.translocoService.translate('summary.grid.totalLabor')} (${this.translocoService.translate(
      'summary.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
    summaryDecimalPlaces: 3,
  });

  // Hidden columns (required for grouping)
  drawingName = createColumnOptions({
    dataField: 'drawingName',
    caption: this.translocoService.translate('newSummary.grouping.drawing'),
    visible: false,
  });

  material = createColumnOptions({
    dataField: 'material',
    caption: this.translocoService.translate('newSummary.grouping.material'),
    visible: false,
    allowGrouping: true
  });
  
  system = createColumnOptions({
    dataField: 'system',
    caption: this.translocoService.translate('newSummary.grouping.system'),
    visible: false,
  });
}
