import { Injectable } from '@angular/core';
import { CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({
  providedIn: 'root',
})
export class ItemPreviewGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  description = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'itemDescription',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.description'),
    width: '400',
  });

  size = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'size',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.size'),
    width: '75',
  });

  count = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'count',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.count'),
    width: '75',
  });

  lengthAddition = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'lengthAddition',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.lengthAddition'),
    width: '75',
  });

  parallelRuns = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'parallelRuns',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.parallelRuns'),
    width: '75',
  });

  runsToFill = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'runsToFill',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.runsToFill'),
    width: '75',
  });

  lengthMultiplier = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'lengthMultiplier',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.lengthMultiplier'),
    width: '75',
  });

  wireAllowance = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'wireAllowance',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.wireAllowance'),
    width: '75',
  });

  quantity = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'totalQuantity',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.quantity'),
    width: '75',
    cellTemplate: 'precisionOneCell',
  });

  labor = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'labor',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.labor'),
    width: '75',
  });

  price = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'unitPrice',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.price'),
    width: '75',
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
  });

  howMany = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'howMany',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.howMany'),
    width: '75',
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
  });

  howOften  = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'howOften',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.howOften'),
    width: '75',
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
  });
  baseCalculateDisplayValue(lineItem) {
    const calculationBase = lineItem.calculationBase;
    if (calculationBase === CalculationBaseType.Count) {
      return this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.count');
    } else if (calculationBase === CalculationBaseType.Absolute) {
      return this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.absolute');
    } else {
      return this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.length');
    }
  }
}
