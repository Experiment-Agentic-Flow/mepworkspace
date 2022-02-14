import { Injectable } from '@angular/core';
import { createColumnOptions, createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { AssemblyQuantityCellTemplateComponent } from '../../assembly-details/templates/assembly-quantity-cell-template.component';

@Injectable({
  providedIn: 'root',
})
export class AssemblyLengthCountItemsGridDefinition {
  constructor(private translocoService: TranslocoService, private translocoLocaleService: TranslocoLocaleService) {}

  itemDescription = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    dataField: 'itemDescription',
    caption: this.translocoService.translate('assemblyDetails.description'),
    width: '40%',
  });

  sizeString = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    dataField: 'sizeString',
    caption: this.translocoService.translate('assemblyDetails.size'),
    width: '12%',
  });

  base = createColumnOptions({
    alignment: 'right',
    allowEditing: true,
    allowResizing: false,
    allowSorting: false,
    caption: this.translocoService.translate('assemblyDetails.base'),
    dataField: 'base',
    width: '12%',
  });

  howMany = createColumnOptions({
    alignment: 'right',
    allowEditing: true,
    allowResizing: false,
    allowSorting: false,
    caption: this.translocoService.translate('assemblyDetails.howMany'),
    dataField: 'quantity',
    customCellTemplate: {
      templateName: 'assemblyquantitycelltemplate',
      component: AssemblyQuantityCellTemplateComponent,
    },
    width: '12%',
    editorOptions: { format: '#0.00', step: 0 },
    validationRules: [
      createRangeRule({
        min: 0.0,
      }),
    ],
    customizeText: (cellInfo: { value: number }) => this.localizeNumber(cellInfo.value, 2, 2),
  });

  howOften = createColumnOptions({
    alignment: 'right',
    allowEditing: true,
    allowResizing: false,
    allowSorting: false,
    caption: this.translocoService.translate('assemblyDetails.howOften'),
    dataField: 'howOften',
    calculateDisplayValue: '',
    width: '12%',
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
    allowSorting: false,
    caption: this.translocoService.translate('assemblyDetails.quantity'),
    cellTemplate: 'precisionOneCell',
    dataField: 'total',
    width: '12%',
  });

  localizeNumber = (value: number, minimumFractionDigits: number, maximumFractionDigits: number) =>
    this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, {
      minimumFractionDigits,
      maximumFractionDigits,
    });
}
