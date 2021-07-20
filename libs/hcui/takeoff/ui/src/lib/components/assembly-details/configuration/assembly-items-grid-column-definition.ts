import { Injectable } from '@angular/core';
import { createColumnOptions, createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { AssemblyQuantityCellTemplateComponent } from '../templates/assembly-quantity-cell-template.component';

@Injectable({
  providedIn: 'root',
})
export class AssemblyItemsGridDefinition {
  constructor(private translocoService: TranslocoService, private translocoLocaleService: TranslocoLocaleService) {}

  itemDescription = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoff.addItem.assemblyItemDescription'),
    width: '35%',
  });

  sizeString = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoff.addItem.size'),
    width: '25%',
  });

  quantity = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    caption: this.translocoService.translate('quantity'),
    dataField: 'quantity',
    customCellTemplate: {
      templateName: 'assemblyquantitycelltemplate',
      component: AssemblyQuantityCellTemplateComponent,
    },
    width: '20%',
    editorOptions: { format: '#0.00', step: 0 },
    validationRules: [
      createRangeRule({
        min: 0.0,
      }),
    ],
    customizeText: (cellInfo: { value: number }) => this.localizeNumber(cellInfo.value, 2, 2),
  });

  total = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    caption: this.translocoService.translate('total'),
    cellTemplate: 'precisionOneCell',
    dataField: 'total',
    width: '20%',
  });
  
  localizeNumber = (value: number, minimumFractionDigits: number, maximumFractionDigits: number) =>
    this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, {
      minimumFractionDigits,
      maximumFractionDigits,
    });
}
