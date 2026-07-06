import { Injectable } from '@angular/core';
import { AssemblyCategory, CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({
  providedIn: 'root',
})
export class ItemPreviewGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  colorIndicator = createColumnOptions({
    alignment: 'center',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'assemblyCategory',
    caption: '',
    width: 1,
    cellTemplate: 'defaultCell',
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

  lengthAddition = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'lengthAddition',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.lengthAddition'),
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
    calculateDisplayValue: (rowData) => this.isStep1(rowData) ? rowData.parallelRuns : '',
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
    calculateDisplayValue: (rowData) => this.isStep2Or3(rowData) ? rowData.runsToFill : '',
  });

  lengthMultiplier = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'lengthMultiplier',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.lengthMultiplier'),
    width: 90,
    calculateDisplayValue: (rowData) => this.isStep3(rowData) ? rowData.lengthMultiplier : '',
  });

  wireAllowance = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'wireAllowance',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.wireAllowance'),
    width: 110,
    calculateDisplayValue: (rowData) => this.isStep3(rowData) ? rowData.wireAllowance : '',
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

  private isStep1(rowData): boolean {
    return rowData.assemblyCategory === AssemblyCategory.SpecializedBase;
  }

  private isStep2Or3(rowData): boolean {
    return rowData.assemblyCategory === AssemblyCategory.SpecializedAccessories ||
           rowData.assemblyCategory === AssemblyCategory.SpecializedWiring;
  }

  private isStep3(rowData): boolean {
    return rowData.assemblyCategory === AssemblyCategory.SpecializedWiring;
  }
}
