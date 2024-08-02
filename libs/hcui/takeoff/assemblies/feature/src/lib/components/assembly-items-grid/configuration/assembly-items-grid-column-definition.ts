import { Injectable } from '@angular/core';
import { CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { createColumnOptions, createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { AssemblyItemQuantityCellTemplateComponent } from '@hcworkspace/hcui/takeoff/assemblies/ui';
import { AssemblyItemFrequencyCellTemplateComponent } from '@hcworkspace/hcui/takeoff/assemblies/ui';

export enum CalculationBaseTypeCombination {
  CountAndLength,
  CountAndAbsolute,
  LengthAndAbsolute,
  All,
};

type AllowedBaseValuesDelegate = (options: { data?: any; key?: any }) => CalculationBaseTypeCombination;


@Injectable({
  providedIn: 'root',
})
export class AssemblyItemsGridDefinition {
  private allowedBaseValuesCallback: AllowedBaseValuesDelegate = null;

  constructor(private translocoService: TranslocoService, private translocoLocaleService: TranslocoLocaleService) {}

  private countCalculationBaseEntry = {
    baseKey: CalculationBaseType.Count,
    baseTranslation: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.count'),
  };
  private lengthCalculationBaseEntry = {
    baseKey: CalculationBaseType.Length,
    baseTranslation: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.length'),
  };
  private absoluteCalculationBaseEntry = {
    baseKey: CalculationBaseType.Absolute,
    baseTranslation: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.absolute'),
  };

  private defaultCalculationBaseValues = 
    [this.countCalculationBaseEntry, this.lengthCalculationBaseEntry, this.absoluteCalculationBaseEntry];
  private countAndAbsoluteCalculationBaseValues = 
    [this.countCalculationBaseEntry, this.absoluteCalculationBaseEntry];
  private lengthAndAbsoluteCalculationBaseValues = 
    [this.lengthCalculationBaseEntry, this.absoluteCalculationBaseEntry];
  private countAndLengthCalculationBaseValues = 
    [this.countCalculationBaseEntry, this.lengthCalculationBaseEntry];

  registerBaseValuesCallback(callback: AllowedBaseValuesDelegate) {
    this.allowedBaseValuesCallback = callback;
  }
    
  itemDescription = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'itemDescription',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.description'),
    width: '34%',
  });

  sizeString = createColumnOptions({
    alignment: 'left',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    dataField: 'size',
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.size'),
    width: '12%',
  });

  base = createColumnOptions({
    alignment: 'left',
    allowEditing: true,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.base'),
    columnHeaderTooltip: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnTooltips.base'),
    dataField: 'measureType',
    calculateDisplayValue: this.baseCalculateDisplayValue.bind(this),
    width: '12%',
    lookup: {
      dataSource: () => {
        return {
          store: this.getBaseValues(),
        };
      },
      valueExpr: 'baseKey',
      displayExpr: 'baseTranslation',
    },
  });

  baseNew = createColumnOptions({
    alignment: 'left',
    allowEditing: true,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.base'),
    columnHeaderTooltip: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnTooltips.base'),
    dataField: 'calculationBase',
    calculateDisplayValue: this.baseNewCalculateDisplayValue.bind(this),
    width: '12%',
    lookup: {
      dataSource: (options: { data?: any; key?: any }) => {
        return {
          store: this.getBaseNewValues(options),
        };
      },
      valueExpr: 'baseKey',
      displayExpr: 'baseTranslation',
    },
  });

  howMany = createColumnOptions({
    alignment: 'right',
    allowEditing: true,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.howMany'),
    columnHeaderTooltip: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnTooltips.howMany'),
    dataField: 'quantity',
    customCellTemplate: {
      templateName: 'itemQuantityCellTemplate',
      component: AssemblyItemQuantityCellTemplateComponent,
    },
    width: '15%',
    editorOptions: { format: '#0.00', step: 0 },
    validationRules: [
      createRangeRule({
        min: 0.0,
        message: this.translocoService.translate(
          'assembliesTakeoffFeature.assemblyItems.assemblyItemCountValidationRangeMessage'
        ),
      }),
    ],
    customizeText: (cellInfo: { value: number }) => this.localizeNumber(cellInfo.value, 2, 2),
  });

  howOften = createColumnOptions({
    alignment: 'right',
    allowEditing: true,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.howOften'),
    columnHeaderTooltip: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnTooltips.howOften'),
    dataField: 'frequency',
    customCellTemplate: {
      templateName: 'itemFrequencyCellTemplate',
      component: AssemblyItemFrequencyCellTemplateComponent,
    },
    width: '15%',
    editorOptions: { format: '#0.00', step: 0 },
    validationRules: [
      createRangeRule({
        min: 0.01,
        message: this.translocoService.translate(
          'assembliesTakeoffFeature.assemblyItems.assemblyItemFrequencyValidationRangeMessage'
        ),
      }),
    ],
    customizeText: (cellInfo: { value: number }) => this.localizeNumber(cellInfo.value, 2, 2),
  });

  totalQuantity = createColumnOptions({
    alignment: 'right',
    allowEditing: false,
    allowResizing: false,
    allowSorting: false,
    allowReordering: false,
    caption: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.gridColumnCaptions.quantity'),
    cellTemplate: 'precisionOneCell',
    dataField: 'totalQuantity',
    width: '12%',
  });

  localizeNumber = (value: number, minimumFractionDigits: number, maximumFractionDigits: number) =>
    this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, {
      minimumFractionDigits,
      maximumFractionDigits,
    });

  baseCalculateDisplayValue(lineItem) { // to be removed when CT_AssemblyItemsEnhancements is removed
    return lineItem.measureType.toLowerCase() === ItemMeasureType.Count
      ? this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.count')
      : this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.length');
  }

  baseNewCalculateDisplayValue(lineItem) { // to be renamed when CT_AssemblyItemsEnhancements is removed
    const calculationBase = lineItem.calculationBase;
    if (calculationBase === CalculationBaseType.Count) {
      return this.countCalculationBaseEntry.baseTranslation;
    } else if (calculationBase === CalculationBaseType.Absolute) {
      return this.absoluteCalculationBaseEntry.baseTranslation;
    } else {
      return this.lengthCalculationBaseEntry.baseTranslation;
    }
  }

  getBaseValues = () => { // to be removed when CT_AssemblyItemsEnhancements is removed
    return [
      {
        baseKey: ItemMeasureType.Count,
        baseTranslation: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.count'),
      },
      {
        baseKey: ItemMeasureType.Length,
        baseTranslation: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.length'),
      },
    ];
  };

  getBaseNewValues = (options: { data?: any; key?: any }) => { // to be renamed when CT_AssemblyItemsEnhancements is removed
    if (this.allowedBaseValuesCallback) {
      const allowedValues = this.allowedBaseValuesCallback(options);
      switch (allowedValues) {
        case CalculationBaseTypeCombination.CountAndLength:
          return this.countAndLengthCalculationBaseValues;
        case CalculationBaseTypeCombination.CountAndAbsolute:
          return this.countAndAbsoluteCalculationBaseValues;
        case CalculationBaseTypeCombination.LengthAndAbsolute:
          return this.lengthAndAbsoluteCalculationBaseValues;
      }
    }

    return this.defaultCalculationBaseValues;
  };
}

