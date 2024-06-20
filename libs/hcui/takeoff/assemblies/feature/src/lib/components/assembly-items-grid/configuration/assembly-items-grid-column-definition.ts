import { Injectable } from '@angular/core';
import { CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { createColumnOptions, createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { AssemblyItemQuantityCellTemplateComponent } from '@hcworkspace/hcui/takeoff/assemblies/ui';
import { AssemblyItemFrequencyCellTemplateComponent } from '@hcworkspace/hcui/takeoff/assemblies/ui';

type GetAllowedBaseValues = () => CalculationBaseType[];

@Injectable({
  providedIn: 'root',
})
export class AssemblyItemsGridDefinition {
  constructor(private translocoService: TranslocoService, private translocoLocaleService: TranslocoLocaleService) {
    console.log('AssemblyItemsGridDefinition constructor');
  }

  // The calculation base dropdown will show the following values by default
  private defaultCalculationsBaseDropdownValues = [CalculationBaseType.Count, CalculationBaseType.Length, CalculationBaseType.Absolute];

  // This property can be overriden to show different values in the calculation base dropdown
  private allowedBaseValuesCallback : GetAllowedBaseValues = null;

  public registerAllowedBaseValuesCalback(allowedBaseValuesCallback: GetAllowedBaseValues) {
    this.allowedBaseValuesCallback = allowedBaseValuesCallback;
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
      dataSource: () => {
        return {
          store: this.getBaseNewValues(),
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

  baseCalculateDisplayValue(lineItem) {
    return lineItem.measureType.toLowerCase() === ItemMeasureType.Count
      ? this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.count')
      : this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.length');
  }

  baseNewCalculateDisplayValue(lineItem) {
    // TODO - use backwards compatible approach
    const calculationBase = lineItem.calculationBase;
    if (calculationBase === CalculationBaseType.Count) {
      return this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.count');
    } else if (calculationBase === CalculationBaseType.Absolute) {
      return this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.absolute');
    } else {
      return this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.length');
    }
  }

  getBaseValues() {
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

  getBaseNewValues() {
    let shownBaseValues : {
      baseKey: CalculationBaseType,
      baseTranslation: string,
    }[] = [];

    let baseValues = this.allowedBaseValuesCallback ? this.allowedBaseValuesCallback() : this.defaultCalculationsBaseDropdownValues;
    if (this.allowedBaseValuesCallback) {
      baseValues = this.allowedBaseValuesCallback();
    }

    if (baseValues.includes(CalculationBaseType.Count)) {
      shownBaseValues.push({
        baseKey: CalculationBaseType.Count,
        baseTranslation: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.count'),
      }) 
    }
    if (baseValues.includes(CalculationBaseType.Length)) {
      shownBaseValues.push({
        baseKey: CalculationBaseType.Length,
        baseTranslation: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.length'),
      }) 
    }
    if (baseValues.includes(CalculationBaseType.Absolute)) {
      shownBaseValues.push({
        baseKey: CalculationBaseType.Absolute,
        baseTranslation: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.absolute'),
      }) 
    }

    //console.log('allowedBaseValuesCallback: ', this.allowedBaseValuesCallback);
    //console.log('baseValues: ', baseValues);


    return shownBaseValues;
  }; 
}

