import { Injectable } from '@angular/core';
import { createColumnOptions, createRequiredRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { ItemTypeCellTemplateComponent } from '../templates/item-type-cell-template/item-type-cell-template.component';
import { CellValidationComponent } from '../templates/cell-validation/cell-validation.component';
import { CellValidationEditTemplateComponent } from '../templates/cell-validation-edit-template/cell-validation-edit-template.component';
import { customItemTypeGroupingTemplateComponent } from '../templates/custom-group-template/custom-item-type-group-template.component';
import { StateService } from '../../../application-services/state.service';

@Injectable({ providedIn: 'root' })
export class TakeoffItemGridColumnDefinition {
  constructor(private translocoService: TranslocoService, private stateService: StateService) {}

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    name: 'itemDescription',
    dataType: 'string',
    caption: this.translocoService.translate('quantityTakeoffFeature.columnHeaders.itemDescription'),
    allowEditing: true,
    allowFiltering: true,
    cssClass: 'item-description-class',
    allowFixing: true,
    fixed: true,
    validationRules: [
      createRequiredRule({
        type: 'required',
        message: this.translocoService.translate('quantityTakeoffFeature.validations.itemDescription.isRequired'),
      }),
    ],
  });

  itemType = createColumnOptions({
    dataField: 'itemType',
    name: 'itemType',
    dataType: 'string',
    caption: this.translocoService.translate('quantityTakeoffFeature.columnHeaders.itemType'),
    allowEditing: true,
    allowFiltering: true,
    allowGrouping: true,
    fixed: true,
    cssClass: 'item-type-class',
    allowFixing: true,
    customizeText: this.itemTypeDisplayValue.bind(this),
    customEditCellTemplate: {
      templateName: 'itemTypeLookupTemplate',
      component: ItemTypeCellTemplateComponent,
    },
    customGroupCellTemplate: {
      templateName: 'customItemTypeGroupCellTemplate',
      component: customItemTypeGroupingTemplateComponent,
    },
  });

  documentName = createColumnOptions({
    dataField: 'referenceId',
    name: 'documentName',
    dataType: 'string',
    //customizeText: this.getDocumentName.bind(this),
    calculateDisplayValue: this.getDocumentName.bind(this),
    caption: this.translocoService.translate('quantityTakeoffFeature.columnHeaders.documentName'),
    allowFiltering: true,
    cssClass: 'item-description-class',
  });

  itemTypeDisplayValue(data) {
    return this.translocoService.translate(`quantityTakeoffFeature.itemTypes.${data.value}`);
  }

  getDefaultColumnDefinitions(field: string, caption: string) {
    return createColumnOptions({
      alignment: 'right',
      dataField: field + '.value',
      dataType: 'number',
      name: field,
      caption: this.translocoService.translate('quantityTakeoffFeature.columnHeaders.' + caption),
      allowEditing: true,
      allowSearch: true,
      allowFiltering: true,
      visible: false,
      customCellTemplate: {
        templateName: 'cellValidationTemplate',
        component: CellValidationComponent,
      },
      customEditCellTemplate: {
        templateName: 'cellValidationEditTemplate',
        component: CellValidationEditTemplateComponent,
      },
    });
  }

  getDocumentName(data) {
    const documentNames: { id: string; name: string }[] = this.stateService.getAllDocumentNames();
    return documentNames.find((details) => details.id === data.instanceId)?.name;
  }
}
