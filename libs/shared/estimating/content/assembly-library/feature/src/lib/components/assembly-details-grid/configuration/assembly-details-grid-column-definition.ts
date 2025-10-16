import { Injectable } from '@angular/core';
import { CalculationBaseType } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import {
  createColumnOptions,
  createCustomRule,
  createRangeRule,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { QuantityCellTemplateComponent } from './grid-templates/quantity-cell-template.component';
import { FrequencyCellTemplateComponent } from './grid-templates/frequency-cell-template.component';
import { Constants } from '../../../util/constants';
import { SourceCellTemplateComponent } from './grid-templates/source-cell-template.component';

export enum CalculationBaseTypeCombination {
  CountAndLength,
  All,
}

type AllowedBaseValuesDelegate = (options: { data?: any; key?: any }) => CalculationBaseTypeCombination;

@Injectable()
export class AssemblyDetailsGridColumnDefinition {
  minQuantityFrequency: number = 0.01;
  maxQuantityFrequency: number = 999.99;
  private allowedBaseValuesCallback: AllowedBaseValuesDelegate = null;
  private validateBaseCallback: (eventArg) => boolean = null;

  constructor(private translocoService: TranslocoService) {}

  private countCalculationBaseEntry = {
    baseKey: CalculationBaseType.Count,
    baseTranslation: this.translocoService.translate('assemblies.assemblyDetailsGrid.count'),
  };
  private lengthCalculationBaseEntry = {
    baseKey: CalculationBaseType.Length,
    baseTranslation: this.translocoService.translate('assemblies.assemblyDetailsGrid.length'),
  };
  private absoluteCalculationBaseEntry = {
    baseKey: CalculationBaseType.Absolute,
    baseTranslation: this.translocoService.translate('assemblies.assemblyDetailsGrid.absolute'),
  };

  private defaultCalculationBaseValues = [
    this.countCalculationBaseEntry,
    this.lengthCalculationBaseEntry,
    this.absoluteCalculationBaseEntry,
  ];
  private countAndLengthCalculationBaseValues = [this.countCalculationBaseEntry, this.lengthCalculationBaseEntry];

  registerBaseValuesCallback(callback: AllowedBaseValuesDelegate) {
    this.allowedBaseValuesCallback = callback;
  }

  registerBaseValidationCallback(callback: (eventArg) => boolean) {
    this.validateBaseCallback = callback;
  }

  get quotedItem(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'isQuotedItem',
      dataType: 'boolean',
      caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.quotedItem'),
      allowResizing: true,
      allowSorting: false,
      allowFiltering: false,
      alignment: 'center',
      width: 60,
      showEditorAlways: true,
      allowEditing: true,
      allowHiding: false,
    });
  }

  itemDescription = createColumnOptions({
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.itemDescription'),
    dataField: 'itemDescription',
    allowResizing: true,
    allowSorting: false,
    allowFiltering: false,
    minWidth: 130,
    width: '40%',
    allowHiding: false,
  });

  size = createColumnOptions({
    dataField: 'size',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.size'),
    cssClass: Constants.READ_ONLY_CELL,
    allowResizing: true,
    allowSorting: false,
    allowFiltering: false,
    width: 90,
  });

  base = createColumnOptions({
    dataField: 'calculationBase',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.base'),
    allowSorting: false,
    allowResizing: true,
    allowSearch: false,
    allowFiltering: false,
    allowEditing: true,
    width: 50,
    calculateDisplayValue: this.baseCalculateDisplayValue.bind(this),
    lookup: {
      dataSource: (options: { data?: any; key?: any }) => {
        return {
          store: this.getBaseValues(options),
        };
      },
      valueExpr: 'baseKey',
      displayExpr: 'baseTranslation',
    },
    //https://js.devexpress.com/Angular/Documentation/ApiReference/UI_Components/dxDataGrid/Configuration/columns/#setCellValue
    setCellValue: (newData, value, rowData) => {
      newData.calculationBase = value;
      this.updateSanitizedProps(newData, rowData, 'calculationBase');
    },
    allowHiding: false,
    validationRules: [
      createCustomRule({
        reevaluate: false,
        message: '',
        validationCallback: (e) => {
          const isValid = this.validateBaseCallback ? this.validateBaseCallback(e) : true;
          if (!isValid) {
            // Set the custom message based on the current value
            e.rule.message = this.translocoService.translate(
              e.value === CalculationBaseType.Count
                ? 'assemblies.assemblyDetailsGrid.baseLengthDesignationValidationMessage'
                : 'assemblies.assemblyDetailsGrid.baseCountDesignationValidationMessage'
            );
          }
          return isValid;
        },
      }),
    ],
  });

  get frequency(): MEPColumnOptions {
    return createColumnOptions({
      dataField: Constants.FREQUENCY,
      caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.howOften'),
      allowResizing: true,
      allowSorting: false,
      allowFiltering: false,
      allowEditing: true,
      editorOptions: { format: '#0.00', step: 0.01 },
      width: 90,
      customCellTemplate: {
        templateName: 'frequencyCellTemplate',
        component: FrequencyCellTemplateComponent,
      },
      validationRules: [
        createRangeRule({
          min: this.minQuantityFrequency,
          max: this.maxQuantityFrequency,
          message: this.translocoService.translate(
            'assemblies.assemblyDetailsGrid.assemblyHowOftenHowManyValidationMessage',
            { min: this.minQuantityFrequency, max: this.maxQuantityFrequency }
          ),
        }),
      ],
      setCellValue: (newData, value, rowData) => {
        newData[Constants.FREQUENCY] = value;
        this.updateSanitizedProps(newData, rowData, Constants.FREQUENCY);
      },
      allowHiding: false,
    });
  }

  get quantity(): MEPColumnOptions {
    return createColumnOptions({
      dataField: Constants.QUANTITY,
      caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.howMany'),
      allowResizing: true,
      allowSorting: false,
      allowFiltering: false,
      allowEditing: true,
      editorOptions: { format: '#0.00', step: 0.01 },
      width: 90,
      customCellTemplate: {
        templateName: 'quantityCellTemplate',
        component: QuantityCellTemplateComponent,
      },
      validationRules: this.getQuantityValidations(),
      setCellValue: (newData, value, rowData) => {
        newData[Constants.QUANTITY] = value;
        this.updateSanitizedProps(newData, rowData, Constants.QUANTITY);
      },
      allowHiding: false,
    });
  }

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.catalogNumber'),
    cssClass: Constants.READ_ONLY_CELL,
    allowResizing: true,
    allowSorting: false,
    allowFiltering: false,
    width: 90,
  });

  manufacturerName = createColumnOptions({
    dataField: 'manufacturerName',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.manufacturerName'),
    cssClass: Constants.READ_ONLY_CELL,
    allowResizing: true,
    allowSorting: false,
    allowFiltering: false,
    width: 90,
  });

  installationType = createColumnOptions({
    dataField: 'installationType',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.installationType'),
    cssClass: Constants.READ_ONLY_CELL,
    allowResizing: true,
    allowSorting: false,
    allowFiltering: false,
    width: 90,
  });

  color = createColumnOptions({
    dataField: 'color',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.color'),
    cssClass: Constants.READ_ONLY_CELL,
    allowResizing: true,
    allowSorting: false,
    allowFiltering: false,
    width: 90,
  });

  material = createColumnOptions({
    dataField: 'material',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.material'),
    cssClass: Constants.READ_ONLY_CELL,
    allowResizing: true,
    allowSorting: false,
    allowFiltering: false,
    width: 90,
  });

  finish = createColumnOptions({
    dataField: 'finish',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.finish'),
    cssClass: Constants.READ_ONLY_CELL,
    allowResizing: true,
    allowSorting: false,
    allowFiltering: false,
    width: 90,
  });

  totalPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'price',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.totalPrice'),
    calculateCellValue: this.calculateTotalPrice.bind(this),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    cssClass: Constants.READ_ONLY_CELL,
    allowResizing: true,
    allowSorting: false,
    allowFiltering: false,
    width: 120,
  });

  totalLabor = createColumnOptions({
    alignment: 'right',
    dataField: 'labor',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.totalLabor'),
    calculateCellValue: (rowData) => rowData.labor * rowData.quantity,
    cellTemplate: 'precisionTwoCell',
    cssClass: Constants.READ_ONLY_CELL,
    allowResizing: true,
    allowSorting: false,
    allowFiltering: false,
    width: 120,
  });

  source = createColumnOptions({
    dataField: 'source',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.source'),
    customCellTemplate: {
      templateName: 'sourceTemplate',
      component: SourceCellTemplateComponent,
    },
    allowSorting: false,
    allowFiltering: false,
    allowResizing: true,
  });

  getQuantityValidations() {
    let validationRules = [];
    validationRules.push(
      createCustomRule({
        reevaluate: false,
        message: this.translocoService.translate('assemblies.assemblyDetailsGrid.assemblyQuantityMessage'),
        validationCallback: this.validateQuantity,
      })
    );
    validationRules.push(
      createRangeRule({
        min: this.minQuantityFrequency,
        max: this.maxQuantityFrequency,
        message: this.translocoService.translate(
          'assemblies.assemblyDetailsGrid.assemblyHowOftenHowManyValidationMessage',
          { min: this.minQuantityFrequency, max: this.maxQuantityFrequency }
        ),
      })
    );

    return validationRules;
  }

  validateQuantity(eventArg): boolean {
    return eventArg.value > 0;
  }

  baseCalculateDisplayValue(item) {
    switch (item.calculationBase) {
      case CalculationBaseType.Count:
        return this.countCalculationBaseEntry.baseTranslation;
      case CalculationBaseType.Length:
        return this.lengthCalculationBaseEntry.baseTranslation;
      case CalculationBaseType.Absolute:
        return this.absoluteCalculationBaseEntry.baseTranslation;
      default: //fallback to count
        return this.countCalculationBaseEntry.baseTranslation;
    }
  }

  calculateTotalPrice(rowData) {
    if (rowData.isQuotedItem) {
      return null;
    }
    return rowData.price * rowData.quantity;
  }

  getBaseValues = (options: { data?: any; key?: any }) => {
    if (this.allowedBaseValuesCallback) {
      const allowedValues = this.allowedBaseValuesCallback(options);
      switch (allowedValues) {
        case CalculationBaseTypeCombination.CountAndLength:
          return this.countAndLengthCalculationBaseValues;
      }
    }

    return this.defaultCalculationBaseValues;
  };

  private updateSanitizedProps(newData, rowData, key) {
    /*
        If user wants to change modified data which is done during import process.
        After modification application should not show sanitized notification on UI
    */
    if ((rowData.sanitizedProps || {}).hasOwnProperty(key)) {
      newData.sanitizedProps = {
        ...rowData.sanitizedProps,
        [key]: null,
      };
    }
  }
}
