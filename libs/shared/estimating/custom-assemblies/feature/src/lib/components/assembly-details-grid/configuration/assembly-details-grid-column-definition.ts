import { Injectable } from '@angular/core';
import { AssemblyItemView } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { createColumnOptions, createCustomRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { QuantityCellTemplateComponent } from './grid-templates/quantity-cell-template.component';

@Injectable()
export class AssemblyDetailsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) { }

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
    dataField: 'base',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.base'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowResizing: false,
    allowSearch: false,
    allowFiltering: false,
    width: 100,
  });

  quantity = createColumnOptions({
    dataField: 'quantity.value',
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
    validationRules: [
      createCustomRule({
        reevaluate: false,
        message: this.translocoService.translate('assemblies.assemblyDetailsGrid.assemblyQuantityMessage'),
        validationCallback: this.validateQuantity,
      }),
      // createCustomRule({
      //   message: this.translocoService.translate('assemblies.assemblyDetailsGrid.assembly3DQuantityMessage'),
      //   ignoreEmptyValue: false,
      //   reevaluate: true,
      //   validationCallback: this.validateQuantityForCountWith3D,
      // }),
      createCustomRule({
        reevaluate: false,
        message: this.translocoService.translate('assemblies.assemblyDetailsGrid.assemblyWholeNumberQuantityMessage'),
        validationCallback: this.validateQuantityForCountItems
      }),
    ],
  });

  validateQuantity(eventArg): boolean {
    return eventArg.value > 0;
  }

  validateQuantityForCountWith3D(eventArg): boolean {
    const data: AssemblyItemView = eventArg.data;
    if (data.measureType === 'Count' && data.hasMateria3DImage) {
      return eventArg.value >= data.quantity.oldValue;
    }
    return true;
  }

  validateQuantityForCountItems(eventArg): boolean {
    const data: AssemblyItemView = eventArg.data;
    if (data.measureType === 'Count' && !Number.isInteger(eventArg.value)) {
      return false;
    }
    return true;
  }
}
