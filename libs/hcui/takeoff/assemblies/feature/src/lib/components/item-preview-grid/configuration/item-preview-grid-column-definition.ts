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
    width: '300',
  });

  size = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'size',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.size'),
    width: '50',
  });

  count = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'size',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.count'),
    width: '50',
  });

  lengthAddition = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'size',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.lengthAddition'),
    width: '50',
  });

  parallelRuns = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'size',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.parallelRuns'),
    width: '50',
  });

  runsToFill = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'size',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.runsToFill'),
    width: '50',
  });

  lengthMultiplier = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'size',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.lengthMultiplier'),
    width: '50',
  });

  wireAllowance = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'calculationBase',
    calculateDisplayValue: this.baseCalculateDisplayValue.bind(this),
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.wireAllowance'),
    width: '50',
  });

  quantity = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'totalQuantity',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.quantity'),
    width: '50',
    cellTemplate: 'precisionOneCell',
  });

  labor = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'calculationBase',
    calculateDisplayValue: this.baseCalculateDisplayValue.bind(this),
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.labor'),
    width: '50',
  });

  price = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'unitPrice',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.price'),
    width: '50',
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
  });

  howMany = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'unitPrice',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.howMany'),
    width: '50',
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
  });

  howOften  = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'unitPrice',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.howOften'),
    width: '50',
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
