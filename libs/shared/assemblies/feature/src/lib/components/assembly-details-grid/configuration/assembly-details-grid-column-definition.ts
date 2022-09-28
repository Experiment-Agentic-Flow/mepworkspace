import { Injectable } from '@angular/core';
import { AssemblyItemView } from '@hcworkspace/shared/assemblies/model';
import { createColumnOptions, createCustomRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { QuantityCellTemplateComponent } from './grid-templates/quantity-cell-template.component';

@Injectable()
export class AssemblyDetailsGridColumnDefinition {
 
  constructor(private translocoService: TranslocoService) {}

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
    setCellValue(newData, value, currentRowData) {
      newData.oldQuantity = currentRowData.quantity;
      newData.quantity = value;
    },
    validationRules: [
      createCustomRule({
        reevaluate: false,
        message: this.translocoService.translate('assemblies.assemblyDetailsGrid.assemblyQuantityMessage'),
        validationCallback: this.validateQuantity,
      }),
      createCustomRule({
        message: this.translocoService.translate('assemblies.assemblyDetailsGrid.assembly3DQuantityMessage'),
        ignoreEmptyValue: false,
        reevaluate: true,
        validationCallback: this.validateQuantityForCountWith3D,
      }),
    ],
  });

  validateQuantity(eventArg): boolean { 
    return eventArg.value > 0;   
  }

  validateQuantityForCountWith3D(eventArg): boolean {    
    const data: AssemblyItemView = eventArg.data;
    if (data.measureType === 'Count' && data.has3DImage) {
      return eventArg.value >= data.oldQuantity ;
    }
    return true;
  }
}
