import { Injectable } from '@angular/core';
import { AssemblyItemUi, CalculationBaseType } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { createColumnOptions, createCustomRule, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { QuantityCellTemplateComponent } from './grid-templates/quantity-cell-template.component';

@Injectable()
export class AssemblyDetailsGridColumnDefinition {  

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
    cssClass: 'read-only-cell',
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
    width: 90,
  });

  base = createColumnOptions({
    dataField: 'calculationBase',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.base'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowResizing: false,
    allowSearch: false,
    allowFiltering: false,
    width: 100,
  });

  get quantity(): MEPColumnOptions {
  return createColumnOptions({
    dataField: 'quantity',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.qty'),
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
    allowEditing: true,
    editorOptions: { format: '#0.00', step: 0, showClearButton: true },
    width: 90,
    customCellTemplate: {
      templateName: 'quantityCellTemplate',
      component: QuantityCellTemplateComponent,
    },
    validationRules:  this.getQuantityValidations(),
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
}
