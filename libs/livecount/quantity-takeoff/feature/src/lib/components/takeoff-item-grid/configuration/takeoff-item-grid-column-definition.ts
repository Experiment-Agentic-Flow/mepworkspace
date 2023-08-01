import { Injectable } from '@angular/core';
import { createAsyncRule, createColumnOptions, createRequiredRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { ItemTypeCellTemplateComponent } from '../templates/item-type-cell-template/item-type-cell-template.component';
import mockTakeoffItems from '../../../assets/mock-data/takeoff-items.json';
import { CellValidationComponent } from '../templates/cell-validation/cell-validation.component';
import { CellValidationEditTemplateComponent } from '../templates/cell-validation-edit-template/cell-validation-edit-template.component';
import { customItemTypeGroupingTemplateComponent } from '../templates/custom-group-template/custom-item-type-group-template.component';

@Injectable({ providedIn: 'root' })
export class TakeoffItemGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    name: 'itemDescription',
    dataType: "string",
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
      createAsyncRule({
        type: 'async',
        message: this.translocoService.translate('quantityTakeoffFeature.validations.itemDescription.mustBeUnique'),
        validationCallback: this.validateItemDescriptionUnique.bind(this),
        reevaluate: true,
      }),
    ],
  });

  itemType = createColumnOptions({
    dataField: 'itemType',
    name: 'itemType',
    dataType: "string",
    caption: this.translocoService.translate('quantityTakeoffFeature.columnHeaders.itemType'),
    allowEditing: true,
    allowFiltering: true,
    allowGrouping: true,
    cssClass: 'item-type-class',
    allowFixing: true,
    setCellValue: this.itemTypeDisplayValue.bind(this),
    allowEditing: true,
    allowGrouping: true,
    calculateDisplayValue: this.itemTypeDisplayValue.bind(this),
    customEditCellTemplate: {
      templateName: 'itemTypeLookupTemplate',
      component: ItemTypeCellTemplateComponent,
    },
    customGroupCellTemplate: {
      templateName: 'customGroupCellTemplate',
      component: customItemTypeGroupingTemplateComponent,
    },
  });

  itemTypeDisplayValue(data){
    return this.translocoService.translate(`quantityTakeoffFeature.itemTypes.${data.itemType}`)
  }

  private validateItemDescriptionUnique(event) {
    let takeoffItems: { id: string; itemDescription: string; itemType: string }[] = mockTakeoffItems;
    let duplicateItemFound = takeoffItems.find(
      (mockItem) =>
        mockItem.itemDescription.toLocaleLowerCase() === event.value.toLocaleLowerCase() &&
        mockItem.id !== event.data.id
    );
    return Promise.resolve(!duplicateItemFound);
  }

  getDefaultColumnDefinitions(field: string, caption: string){
    return createColumnOptions({
      dataField: field + '.value',
      dataType: "number",
      name: field,
      caption: this.translocoService.translate('quantityTakeoffFeature.columnHeaders.'+caption),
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


}
