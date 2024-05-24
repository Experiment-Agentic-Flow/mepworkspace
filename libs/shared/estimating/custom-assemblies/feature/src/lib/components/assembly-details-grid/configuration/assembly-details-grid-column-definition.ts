import { Injectable } from '@angular/core';
import { AssemblyItemUi, CalculationBaseType } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { createColumnOptions, createCustomRule, createRangeRule, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { QuantityCellTemplateComponent } from './grid-templates/quantity-cell-template.component';
import { FrequencyCellTemplateComponent } from './grid-templates/frequency-cell-template.component';
import { Constants } from '../../../util/constants';

@Injectable()
export class AssemblyDetailsGridColumnDefinition {

  minQuantityFrequency: number = 0.01;
  maxQuantityFrequency: number = 999.99;

  constructor(private translocoService: TranslocoService) {
  }

  itemDescription = createColumnOptions({
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.itemDescription'),
    dataField: 'itemDescription',
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
    minWidth: 130,
    width: '40%',
  });

  size = createColumnOptions({
    dataField: 'size',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.size'),
    cssClass: Constants.READ_ONLY_CELL,
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
    width: 90,
  });

  baseOld = createColumnOptions({
    dataField: 'calculationBase',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.base'),
    cssClass: Constants.READ_ONLY_CELL,
    allowSorting: false,
    allowResizing: false,
    allowSearch: false,
    allowFiltering: false,
    width: 100,
  });

  base = createColumnOptions({
    dataField: 'calculationBase',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.base'),
    allowSorting: false,
    allowResizing: false,
    allowSearch: false,
    allowFiltering: false,
    allowEditing: true,
    width: 100,
    calculateDisplayValue: this.baseCalculateDisplayValue.bind(this),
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

  get frequency(): MEPColumnOptions {
    return createColumnOptions({
      dataField: Constants.FREQUENCY,
      caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.howOften'),
      allowResizing: false,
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
            { min: this.minQuantityFrequency, max: this.maxQuantityFrequency }),
        }),
      ],
    });
  }

  get quantityOld(): MEPColumnOptions {
    return createColumnOptions({
      dataField: Constants.QUANTITY,
      caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.qty'),
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      allowEditing: true,
      editorOptions: { format: '#0.00', step: 0 },
      width: 90,
      customCellTemplate: {
        templateName: 'quantityCellTemplate',
        component: QuantityCellTemplateComponent,
      },
      validationRules: this.getQuantityValidations(),
    });
  }

  get quantity(): MEPColumnOptions {
    return createColumnOptions({
      dataField: Constants.QUANTITY,
      caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.howMany'),
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      allowEditing: true,
      editorOptions: { format: '#0.00', step: 0 },
      width: 90,
      customCellTemplate: {
        templateName: 'quantityCellTemplate',
        component: QuantityCellTemplateComponent,
      },
      validationRules: this.getQuantityValidations(),
    });
  }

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
      createCustomRule({
        reevaluate: false,
        message: this.translocoService.translate('assemblies.assemblyDetailsGrid.assemblyWholeNumberQuantityMessage'),
        validationCallback: this.validateQuantityForCountItems,
      })
    );

    validationRules.push(
      createRangeRule({
        min: this.minQuantityFrequency,
        max: this.maxQuantityFrequency,
        message: this.translocoService.translate(
          'assemblies.assemblyDetailsGrid.assemblyHowOftenHowManyValidationMessage',
          { min: this.minQuantityFrequency, max: this.maxQuantityFrequency }),
      }));

    return validationRules;
  }

  validateQuantity(eventArg): boolean {
    return eventArg.value > 0;
  }

  validateQuantityForCountItems(eventArg): boolean {
    const data: AssemblyItemUi = eventArg.data;
    if (data.calculationBase === CalculationBaseType.Count && !Number.isInteger(eventArg.value)) {
      return false;
    }
    return true;
  }

  baseCalculateDisplayValue(item) {
    switch (item.calculationBase) {
      case CalculationBaseType.Count:
        return this.translocoService.translate('assemblies.assemblyDetailsGrid.count');
      case CalculationBaseType.Length:
        return this.translocoService.translate('assemblies.assemblyDetailsGrid.length');
      case CalculationBaseType.Absolute:
        return this.translocoService.translate('assemblies.assemblyDetailsGrid.absolute');
      default: //fallback to count
        return this.translocoService.translate('assemblies.assemblyDetailsGrid.count');
    }
  }

  getBaseValues = () => {
    return [
      {
        baseKey: "Count",
        baseTranslation: this.translocoService.translate('assemblies.assemblyDetailsGrid.count'),
      },
      {
        baseKey: "Length",
        baseTranslation: this.translocoService.translate('assemblies.assemblyDetailsGrid.length'),
      },
      {
        baseKey: "Absolute",
        baseTranslation: this.translocoService.translate('assemblies.assemblyDetailsGrid.absolute'),
      },
    ];
  };
}
