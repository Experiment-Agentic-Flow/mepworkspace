import { Injectable } from '@angular/core';
import { createColumnOptions, createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Injectable()
export class TakeoffLaborGridColumnDefinition {
  constructor(private translocoService: TranslocoService, private translocoLocaleService: TranslocoLocaleService) {}

  labor = createColumnOptions({
    alignment: 'right',
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'labor',
    caption: `${this.translocoService.translate(
      'sharedTakeoffFeature.takeoffLabor.labor'
    )} (${this.translocoService.translate('sharedTakeoffFeature.takeoffLabor.hrs')})`,
    cellTemplate: 'precisionThreeCell',
    editorOptions: {
      format: '#,##0.###',
    },
    minWidth: 100,
    width: '33%',
    validationRules: [
      createRangeRule({
        min: 0.0,
        message: this.translocoService.translate('sharedTakeoffFeature.takeoffLabor.laborValidationMessage'),
      }),
    ],
    id:'tbTakeoffLabor'
  });

  laborQuantity = createColumnOptions({
    alignment: 'right',
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'laborQuantity',
    cellTemplate: 'defaultCell',
    editorOptions: {
      format: '#,##0.###',
    },
    caption: this.translocoService.translate('sharedTakeoffFeature.takeoffLabor.laborQuantity'),
    minWidth: 100,
    width: '33%',
    validationRules: [
      createRangeRule({
        min: 0.001,
        message: this.translocoService.translate('sharedTakeoffFeature.takeoffLabor.laborUnitValidationMessage'),
      }),
    ],
    id:'tbTakeoffLaborUnit'
  });

  laborTotal = createColumnOptions({
    alignment: 'right',
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    caption: `${this.translocoService.translate(
      'sharedTakeoffFeature.takeoffLabor.totalLabor'
    )} (${this.translocoService.translate('sharedTakeoffFeature.takeoffLabor.hrs')})`,
    cellTemplate: 'precisionThreeCell',
    dataField: 'laborTotal',
    minWidth: 100,
    width: '33%',
  });
}
