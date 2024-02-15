import { Injectable } from '@angular/core';
import { AssemblyItemView, MeasureType } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { createColumnOptions, createCustomRule, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';
import { QuantityCellTemplateComponent } from './grid-templates/quantity-cell-template.component';

@Injectable()
export class AssemblyDetailsGridColumnDefinition {  
   private access3DViewer = false;

  constructor(private translocoService: TranslocoService, private stateService: StateService) {
    this.stateService.access3DViewer$
      .pipe(take(1))
      .subscribe((access3DViewer) => (this.access3DViewer = access3DViewer));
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
    dataField: 'base',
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

    if (this.access3DViewer) {
      validationRules.push(
        createCustomRule({
          message: this.translocoService.translate('assemblies.assemblyDetailsGrid.assembly3DQuantityMessage'),
          ignoreEmptyValue: false,
          reevaluate: true,
          validationCallback: this.validateQuantityForCountWith3D,
        })
      );
    }

    return validationRules;
  }

  validateQuantity(eventArg): boolean {
    return eventArg.value > 0;
  }

  validateQuantityForCountWith3D(eventArg): boolean {
    const data: AssemblyItemView = eventArg.data;
    if (data.measureType === MeasureType.Count && data.hasMateria3DImage) {
      return eventArg.value >= data.quantity.oldValue;
    }
    return true;
  }

  validateQuantityForCountItems(eventArg): boolean {
    const data: AssemblyItemView = eventArg.data;
    if (data.measureType === MeasureType.Count && !Number.isInteger(eventArg.value)) {
      return false;
    }
    return true;
  }
}
