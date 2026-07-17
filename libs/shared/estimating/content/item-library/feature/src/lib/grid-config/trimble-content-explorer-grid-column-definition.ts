import { Injectable } from '@angular/core';
import {
  MEPColumnOptions,
  createColumnOptions,
  createCustomRule,
  createRangeRule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../transloco.scope';
import { LaborHoursCellTemplateComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { createNetPriceRangeValidator } from '@hcworkspace/hcui/takeoff/shared/util';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';

@Injectable()
export class TrimbleContentExplorerGridColumnDefinition {
  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService
  ) {}

  discountMultiplier = createColumnOptions({
    caption: this.translocoService.translate(
      `${featureScopeName}.trimbleContentExplorer.gridColumns.discountMultiplier`
    ),
    dataField: 'discountMultiplier',
    alignment: 'right',
    cellTemplate: 'precisionThreeCell',
    allowEditing: true,
    editorOptions: { format: '#0.000', step: 0, showClearButton: true },
    dataType: 'number',
    validationRules: [
      createRangeRule({
        min: 0.0,
        max: 10.0,
        message: this.translocoService.translate(
          `${featureScopeName}.trimbleContentExplorer.gridColumns.discountMultiplierGreater`
        ),
      }),
    ],
  });

  netPrice = createColumnOptions({
    caption: this.translocoService.translate(`${featureScopeName}.trimbleContentExplorer.gridColumns.netPrice`),
    dataField: 'netPrice',
    alignment: 'right',
    cellTemplate: 'precisionTwoCell',
    headerCellTemplate: 'currencyHeaderCell',
    allowEditing: true,
    editorOptions: { format: '#0.00', step: 0, showClearButton: true },
    dataType: 'number',
    validationRules: [
      createRangeRule({
        min: 0.0,
        message: this.translocoService.translate(
          `${featureScopeName}.trimbleContentExplorer.gridColumns.netPriceGreater`
        ),
      }),
      createCustomRule({
        reevaluate: true,
        validationCallback: createNetPriceRangeValidator({
          message: (args) =>
            this.translocoService.translate(
              `${featureScopeName}.trimbleContentExplorer.gridColumns.netPriceDiscountMultiplierRange`,
              {
                maxNetPrice: this.translocoLocaleService.localizeNumber(args[0], 'decimal', undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }),
              }
            ),
        }),
      }),
    ],
  });

  customLabor = createColumnOptions({
    caption: this.translocoService.translate(`${featureScopeName}.trimbleContentExplorer.gridColumns.customLabor`),
    dataField: 'customLabor',
    customCellTemplate: {
      templateName: 'mepLaborHoursCell',
      component: LaborHoursCellTemplateComponent,
    },
    alignment: 'right',
    allowEditing: true,
    editorOptions: { format: '#0.000', step: 0, showClearButton: true },
    dataType: 'number',
    validationRules: [
      createRangeRule({
        min: 0.0,
        message: this.translocoService.translate(`${featureScopeName}.trimbleContentExplorer.gridColumns.laborGreater`),
      }),
    ],
  });

  laborQuantity = createColumnOptions({
    caption: this.translocoService.translate(`${featureScopeName}.trimbleContentExplorer.gridColumns.laborUnit`),
    dataField: 'laborQuantity',
    alignment: 'right',
    cellTemplate: 'precisionThreeCell',
  });

  getColumns(): MEPColumnOptions[] {
    const columns = [this.discountMultiplier, this.netPrice, this.customLabor, this.laborQuantity];

    return columns;
  }
}
