import { Injectable } from '@angular/core';
import { CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({
  providedIn: 'root',
})
export class ItemPreviewGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  // This column is used exclusively to group the items into logical sections.
  // It remains hidden as a standard column (visible: false) and only displays its text as the group header.
  groupHeaderLabel = createColumnOptions({
    alignment: 'center',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    allowGrouping: true,
    dataField: 'groupHeaderLabel',
    groupIndex: 0,
    visible: false,
  });

  description = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'itemDescription',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.description'),
    width: 400,
  });

  size = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'size',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.size'),
    width: 90,
  });

  count = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'count',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.count'),
    width: 90,
  });

  length = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'length',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.length'),
    width: 90,
  });

  parallelRuns = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'parallelRuns',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.parallelRuns'),
    width: 90,
  });

  runsToFill = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'runsToFill',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.runsToFill'),
    width: 90,
  });

  lengthMultiplier = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'lengthMultiplier',
    caption: this.translocoService.translate(
      'assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.lengthMultiplier'
    ),
    width: 90,
  });

  lengthAddition = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'lengthAddition',
    caption: this.translocoService.translate(
      'assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.lengthAddition'
    ),
    width: 90,
  });

  quantity = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'totalQuantity',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.quantity'),
    width: 90,
    cellTemplate: 'precisionOneCell',
  });

  labor = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'laborHours',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.labor'),
    width: 90,
    cellTemplate: 'precisionTwoCell',
    calculateDisplayValue: (rowData) => rowData.laborHours ?? 0,
  });

  price = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'unitPrice',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.price'),
    width: 90,
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    calculateDisplayValue: (rowData) => rowData.unitPrice ?? 0,
  });

  howMany = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'quantity',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.howMany'),
    width: 90,
  });

  howOften = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'frequency',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.howOften'),
    width: 90,
    calculateDisplayValue: this.howOftenCalculateDisplayValue.bind(this),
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

  private howOftenCalculateDisplayValue(lineItem) {
    if (lineItem.calculationBase === CalculationBaseType.Absolute) {
      return 1;
    }
    return lineItem.frequency;
  }
}
