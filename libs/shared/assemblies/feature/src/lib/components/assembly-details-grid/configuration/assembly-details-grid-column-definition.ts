import { createColumnOptions,  createCustomRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class AssemblyDetailsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  itemDescription = createColumnOptions({
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.itemDescription'),
    dataField: 'itemDescription',
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
    minWidth: 150,
    width: '40%',
  });

  size = createColumnOptions({
    dataField: 'size',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.size'),
    cssClass: 'read-only-cell',
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
  });

  base = createColumnOptions({
    dataField: 'base',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.base'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowSearch: false,
    allowFiltering: false,
  });

  quantity = createColumnOptions({
    alignment: 'right',
    dataField: 'quantity',
    caption: this.translocoService.translate('assemblies.assemblyDetailsGrid.qty'),
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
    allowEditing: true,
    editorOptions: { format: '#0.00', step: 0, showClearButton: true },
    cellTemplate: 'precisionTwoCell',
    validationRules: [
      createCustomRule({
        reevaluate: false,
        message: this.translocoService.translate('assemblies.assemblyDetailsGrid.assemblyQuantityMessage'),
        validationCallback: this.validateQuantity
      })
    ],
  });
  
  validateQuantity(eventArg) {
    if (eventArg.value > 0) {
      return true;
    }
    return false;
  }
}
